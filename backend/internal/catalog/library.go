package catalog

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"slices"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/product"
)

// Vocab is what the product engine needs from the platform's fixed lists.
var Vocab = product.Vocab{Looks: Looks, Allergens: Allergens}

// maxProductTypes is only a guard for the size of the document; how many products a shop
// may have is a limit of its plan (decision 0027).
const maxProductTypes = 1000

// checkProductTypes validates the shop's configured products. A draft only has
// to be well formed; for publication every product that is on must be ready to
// sell. A product that is off is never held against the shop.
func (d *Document) checkProductTypes(p *problems, publish bool) {
	if len(d.ProductTypes) > maxProductTypes {
		p.add("no máximo %d produtos configuráveis", maxProductTypes)
	}
	seen, names := map[string]bool{}, map[string]bool{}
	for _, t := range d.ProductTypes {
		if seen[t.ID] {
			p.add("produto configurável repetido: %q", t.ID)
		}
		seen[t.ID] = true
		// The same name twice is the same product twice (case, accents and spaces do not tell them apart).
		if k := product.NameKey(t.Name); k != "" {
			if names[k] {
				p.add("produto repetido: já existe um produto chamado %q", t.Name)
			}
			names[k] = true
		}
		if publish && !t.Active {
			continue
		}
		typeProblems(p, t, publish)
	}
}

// typeProblems adds what is wrong with one product; publishing asks more of it.
func typeProblems(p *problems, t product.Type, publish bool) {
	var ve *product.ValidationError
	if err := product.Check(t, publish, Vocab); errors.As(err, &ve) {
		p.addIssues(ve.Issues)
	}
	if publish {
		// What a customer may eat is only sold once the shop has said what is in it.
		p.addIssues(product.AllergenIssues(t))
	}
}

// SaleItem is a product on sale, for the guide to take the shop to it.
type SaleItem struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Pending bool   `json:"pending"` // something still stops it from being published
}

// OnSale lists the products the shop has switched on, in its order.
func (d *Document) OnSale() []SaleItem {
	types := slices.Clone(d.ProductTypes)
	slices.SortStableFunc(types, func(a, b product.Type) int { return a.Position - b.Position })
	out := []SaleItem{}
	for _, t := range types {
		if !t.Active {
			continue
		}
		var p problems
		typeProblems(&p, t, true)
		out = append(out, SaleItem{ID: t.ID, Name: t.Name, Pending: p.err() != nil})
	}
	return out
}

// Model is a version of a library model, as read from the platform's library.
type Model struct {
	Key        string       `json:"key"`
	Name       string       `json:"name"`
	Summary    string       `json:"summary"`
	Commercial string       `json:"commercial"`
	Version    int          `json:"version"`
	Type       product.Type `json:"type"`
}

// Library returns the models of the current shop's segment, in display order (those on): what a new shop receives and
// what its library page offers. It runs in the shop's transaction.
func Library(ctx context.Context, tx pgx.Tx) ([]Model, error) {
	rows, err := tx.Query(ctx, `
		SELECT key, name, summary, commercial, version, definition FROM product_template
		WHERE active AND segment_key = (SELECT segment_key FROM tenant
			WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid)
		ORDER BY position, key`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Model{}
	for rows.Next() {
		var m Model
		var raw []byte
		if err := rows.Scan(&m.Key, &m.Name, &m.Summary, &m.Commercial, &m.Version, &raw); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(raw, &m.Type); err != nil {
			return nil, fmt.Errorf("library %s: %w", m.Key, err)
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

// ModelVersion reads one stored version of a model, on or off.
func ModelVersion(ctx context.Context, tx pgx.Tx, key string, version int) (Model, error) {
	var m Model
	var raw []byte
	err := tx.QueryRow(ctx, `
		SELECT key, name, summary, commercial, version, definition FROM product_template_version
		WHERE key = $1 AND version = $2`, key, version).Scan(&m.Key, &m.Name, &m.Summary, &m.Commercial, &m.Version, &raw)
	if err != nil {
		return m, err
	}
	return m, json.Unmarshal(raw, &m.Type)
}

// LatestModel reads the current version of a model, on or off.
func LatestModel(ctx context.Context, tx pgx.Tx, key string) (Model, error) {
	var v int
	if err := tx.QueryRow(ctx, `SELECT version FROM product_template WHERE key = $1`, key).Scan(&v); err != nil {
		return Model{}, err
	}
	return ModelVersion(ctx, tx, key, v)
}

// Copy makes the shop's own, independent copy of a model. It starts off: the
// shop has to price it before it can be sold.
func (m Model) Copy() product.Type {
	t := product.Template{Key: m.Key, Version: m.Version, Type: m.Type}.Clone()
	t.Name, t.Summary, t.Active = m.Name, m.Summary, false
	t.Normalize()
	return t
}

// AddModel puts a copy of the model in the document; false when the shop
// already has a product with that code.
func (d *Document) AddModel(m Model) bool {
	if slices.ContainsFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == m.Key }) {
		return false
	}
	t := m.Copy()
	t.Position = len(d.ProductTypes)
	d.ProductTypes = append(d.ProductTypes, t)
	return true
}

// SeedDraft gives a new shop its first draft: the starting template plus a
// copy of every model of the library. It does nothing if a catalogue exists.
func SeedDraft(ctx context.Context, tx pgx.Tx) error {
	var exists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM catalog)`).Scan(&exists); err != nil || exists {
		return err
	}
	models, err := Library(ctx, tx)
	if err != nil {
		return err
	}
	d, err := StartingDocument(ctx, tx)
	if err != nil {
		return err
	}
	for _, m := range models {
		d.AddModel(m)
	}
	_, err = SaveDraft(ctx, tx, 0, d)
	return err
}

// Library states of a model, for the shop.
const (
	ModelNew     = "new"     // not in the shop yet
	ModelCurrent = "current" // the shop's copy is at the latest version
	ModelUpdate  = "update"  // the library has a newer version
	ModelOwn     = "own"     // made by the shop, no library origin
)

// LibraryEntry is one line of the shop's library page.
type LibraryEntry struct {
	Key           string `json:"key"`
	Name          string `json:"name"`
	Summary       string `json:"summary"`
	Commercial    string `json:"commercial"`
	Drawing       string `json:"drawing,omitempty"`
	State         string `json:"state"`
	ShopVersion   int    `json:"shopVersion,omitempty"`
	LatestVersion int    `json:"latestVersion,omitempty"`
	Active        bool   `json:"active"` // the shop sells it
}

// Entries compares the shop's products with the library: every model of the
// library, then the shop's own products.
func (d *Document) Entries(models []Model) []LibraryEntry {
	out := []LibraryEntry{}
	used := map[string]bool{}
	for _, m := range models {
		e := LibraryEntry{Key: m.Key, Name: m.Name, Summary: m.Summary, Commercial: m.Commercial, State: ModelNew, LatestVersion: m.Version}
		if i := slices.IndexFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == m.Key }); i >= 0 {
			t := d.ProductTypes[i]
			used[t.ID] = true
			e.Name, e.Active, e.Drawing = t.Name, t.Active, t.Drawing
			switch {
			case t.Origin == nil:
				e.State = ModelOwn
			case t.Origin.Version < m.Version:
				e.State, e.ShopVersion = ModelUpdate, t.Origin.Version
			default:
				e.State, e.ShopVersion = ModelCurrent, t.Origin.Version
			}
		}
		out = append(out, e)
	}
	for _, t := range d.ProductTypes {
		if !used[t.ID] {
			out = append(out, LibraryEntry{Key: t.ID, Name: t.Name, Summary: t.Summary, Drawing: t.Drawing, State: ModelOwn, Active: t.Active})
		}
	}
	return out
}

// ModelChanges lists what a newer library version would change in the shop's copy.
func (d *Document) ModelChanges(ctx context.Context, tx pgx.Tx, key string) ([]product.Change, int, error) {
	i := slices.IndexFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == key })
	if i < 0 || d.ProductTypes[i].Origin == nil {
		return nil, 0, ErrNoModel
	}
	ours := d.ProductTypes[i]
	base, err := ModelVersion(ctx, tx, key, ours.Origin.Version)
	if err != nil {
		return nil, 0, err
	}
	latest, err := LatestModel(ctx, tx, key)
	if err != nil {
		return nil, 0, err
	}
	return product.Diff(base.Type, latest.Type, ours), latest.Version, nil
}

// ApplyModel applies the chosen changes and moves the copy to the latest
// version: what was not chosen is set aside on purpose.
func (d *Document) ApplyModel(ctx context.Context, tx pgx.Tx, key string, ids []string) ([]string, error) {
	i := slices.IndexFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == key })
	if i < 0 || d.ProductTypes[i].Origin == nil {
		return nil, ErrNoModel
	}
	latest, err := LatestModel(ctx, tx, key)
	if err != nil {
		return nil, err
	}
	applied := product.Apply(&d.ProductTypes[i], latest.Type, ids)
	d.ProductTypes[i].Origin.Version = latest.Version
	d.ProductTypes[i].Normalize()
	return applied, nil
}

// ErrNoModel means the shop has no library copy with that code.
var ErrNoModel = errors.New("catalog: no such model in the shop")
