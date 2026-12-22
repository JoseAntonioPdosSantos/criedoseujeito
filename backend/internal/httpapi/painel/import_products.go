package painel

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/importer"
	"criedoseujeito/api/internal/importkey"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/product"
)

// maxImportProducts bounds one batch: the body is also capped, and a long list is sent in several calls.
const maxImportProducts = 100

type importProductsRequest struct {
	Products []importer.ProductIn `json:"produtos"`
}

type importProductsResponse struct {
	SchemaVersion int                `json:"schemaVersion"`
	Committed     bool               `json:"committed"`
	BatchID       string             `json:"batchId,omitempty"`
	Summary       map[string]int     `json:"summary"`
	Products      []importer.Outcome `json:"products"`
	Draft         map[string]int     `json:"draft"`
	Note          string             `json:"note"`
}

func digest(b []byte) string {
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}

// importProductsPreview says what a batch would do, and writes nothing.
func (s *server) importProductsPreview(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	s.runProducts(w, r, p, false)
}

// importProductsCommit puts a batch into the shop's catalogue draft. It never publishes, never removes a product, and
// never touches one the shop edited (decision 0037).
func (s *server) importProductsCommit(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	s.runProducts(w, r, p, true)
}

func (s *server) runProducts(w http.ResponseWriter, r *http.Request, p importkey.Principal, commit bool) {
	var in importProductsRequest
	if !decodeStrict(w, r, &in) {
		return
	}
	if len(in.Products) == 0 || len(in.Products) > maxImportProducts {
		s.FieldProblem(w, r, "produtos", "Envie de 1 a 100 produtos por chamada.")
		return
	}
	templates, err := importer.Templates()
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	var resp importProductsResponse
	action := ""
	if commit {
		action = "IMPORT_PRODUCTS"
	}
	err = s.agentTx(r, p, action, func(tx pgx.Tx) error {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		c := importer.Context{Doc: draft.Document, Templates: templates, MaxProducts: cur.Limits.MaxProducts, MaxPhotos: cur.Limits.MaxProductPhotos}
		if c.Made, err = loadMade(r.Context(), tx); err != nil {
			return err
		}
		var refs []string
		for _, q := range in.Products {
			refs = append(refs, q.Photos...)
		}
		if c.Staged, err = stagedDigests(r.Context(), tx, refs); err != nil {
			return err
		}
		if c.Photos, c.PhotoCount, err = currentPhotos(r.Context(), tx, draft.Document); err != nil {
			return err
		}
		res := importer.Plan(c, in.Products)
		resp = importProductsResponse{SchemaVersion: importSchemaVersion, Committed: commit, Summary: importer.Summary(res.Outcomes),
			Products: res.Outcomes, Draft: map[string]int{"products": len(res.Doc.ProductTypes), "revision": draft.Revision}}
		if !commit {
			resp.Note = "Prévia: nada foi gravado."
			return nil
		}
		changed := resp.Summary[importer.Create]+resp.Summary[importer.Update] > 0
		photoChange := false
		for _, o := range res.Outcomes {
			photoChange = photoChange || o.PhotoAction == importer.PhotoAttach || o.PhotoAction == importer.PhotoReplace
		}
		resp.Note = "Gravado no rascunho do catálogo da loja. Nada foi publicado: a dona revisa os alérgenos e os preços e publica."
		sourceChange := false
		for _, o := range res.Outcomes {
			accepted := o.Action == importer.Create || o.Action == importer.Update || o.Action == importer.Unchanged
			sourceChange = sourceChange || accepted && o.Source != "" && o.Source != c.Made[o.Ref].Source
		}
		if !changed && !photoChange && !sourceChange {
			return nil
		}
		if changed {
			rev, err := catalog.SaveDraft(r.Context(), tx, draft.Revision, res.Doc)
			if err != nil {
				return err
			}
			resp.Draft["revision"] = rev
		}
		summary, _ := json.Marshal(resp.Summary)
		if err := tx.QueryRow(r.Context(), `
			INSERT INTO import_batch (tenant_id, key_id, kind, summary)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'products', $2) RETURNING id::text`,
			p.KeyID, summary).Scan(&resp.BatchID); err != nil {
			return err
		}
		for _, o := range res.Outcomes {
			if o.Action != importer.Create && o.Action != importer.Update && o.Action != importer.Unchanged {
				continue
			}
			if o.PhotoID != "" {
				if err := attachPhoto(r.Context(), tx, o); err != nil {
					return err
				}
			}
			if _, err := tx.Exec(r.Context(), `
				INSERT INTO import_item (tenant_id, ref, product_id, content_hash, photo_hash, batch_id, source)
				VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6)
				ON CONFLICT (tenant_id, ref) DO UPDATE
				SET content_hash = excluded.content_hash, photo_hash = excluded.photo_hash, batch_id = excluded.batch_id, updated_at = now(),
					source = coalesce(nullif(excluded.source, ''), import_item.source)`,
				o.Ref, o.ProductID, o.Hash, o.PhotoDigest, resp.BatchID, o.Source); err != nil {
				return err
			}
		}
		return prunePhotos(r, tx, res.Doc, "draft")
	})
	if err != nil {
		s.CatalogError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, resp)
}

func loadMade(ctx context.Context, tx pgx.Tx) (map[string]importer.Made, error) {
	rows, err := tx.Query(ctx, `SELECT ref, product_id, content_hash, photo_hash, source FROM import_item`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]importer.Made{}
	for rows.Next() {
		var ref string
		var m importer.Made
		if err := rows.Scan(&ref, &m.ProductID, &m.ContentHash, &m.PhotoHash, &m.Source); err != nil {
			return nil, err
		}
		out[ref] = m
	}
	return out, rows.Err()
}

// stagedDigests gives the digest of each staged photo still waiting (by id); ids that do not exist or expired are absent.
func stagedDigests(ctx context.Context, tx pgx.Tx, ids []string) (map[string]string, error) {
	out := map[string]string{}
	if len(ids) == 0 {
		return out, nil
	}
	rows, err := tx.Query(ctx, `SELECT id::text, content FROM import_photo WHERE id::text = ANY($1) AND expires_at > now()`, ids)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		var b []byte
		if err := rows.Scan(&id, &b); err != nil {
			return nil, err
		}
		out[id] = digest(b)
	}
	return out, rows.Err()
}

// currentPhotos reads the photo each product has now (the draft one, else the published one), and how many products have one.
func currentPhotos(ctx context.Context, tx pgx.Tx, d catalog.Document) (map[string]importer.PhotoInfo, int, error) {
	rows, err := tx.Query(ctx, `
		SELECT DISTINCT ON (product_id) product_id, content FROM product_image
		WHERE content <> ''::bytea ORDER BY product_id, (state = 'draft') DESC`)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	out := map[string]importer.PhotoInfo{}
	n := 0
	for rows.Next() {
		var id string
		var b []byte
		if err := rows.Scan(&id, &b); err != nil {
			return nil, 0, err
		}
		out[id] = importer.PhotoInfo{Has: true, Digest: digest(b)}
		n++
	}
	return out, n, rows.Err()
}

// attachPhoto moves a staged photo into the product's draft photo and removes it from the waiting area.
func attachPhoto(ctx context.Context, tx pgx.Tx, o importer.Outcome) error {
	tag, err := tx.Exec(ctx, `
		INSERT INTO product_image (tenant_id, product_id, state, content, width, height)
		SELECT tenant_id, $1, 'draft', content, width, height FROM import_photo WHERE id::text = $2 AND expires_at > now()
		ON CONFLICT (tenant_id, product_id, state) DO UPDATE
		SET content = excluded.content, width = excluded.width, height = excluded.height, updated_at = now()`, o.ProductID, o.PhotoID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	_, err = tx.Exec(ctx, `DELETE FROM import_photo WHERE id::text = $1`, o.PhotoID)
	return err
}

// importStatus tells an agent what was already imported here: the batches and the products made, each with its state
// now and what is still pending on it, judged as the shop's own panel judges it.
func (s *server) importStatus(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	type batch struct {
		ID      string          `json:"id"`
		Kind    string          `json:"kind"`
		Summary json.RawMessage `json:"summary"`
		At      time.Time       `json:"at"`
	}
	type item struct {
		Ref       string    `json:"ref"`
		ProductID string    `json:"productId"`
		Where     string    `json:"state"`
		UpdatedAt time.Time `json:"updatedAt"`
		Source    string    `json:"origem,omitempty"`
		// Pending is empty for a product the shop removed.
		Pending []product.Issue `json:"pendencias"`
	}
	out := struct {
		SchemaVersion int     `json:"schemaVersion"`
		Batches       []batch `json:"batches"`
		Products      []item  `json:"products"`
		Draft         struct {
			Products int `json:"products"`
			Revision int `json:"revision"`
		} `json:"draft"`
		Published bool `json:"published"`
	}{SchemaVersion: importSchemaVersion, Batches: []batch{}, Products: []item{}}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		view, err := viewCatalog(r, tx)
		if err != nil {
			return err
		}
		draft := view.Draft
		out.Draft.Products, out.Draft.Revision = len(draft.Document.ProductTypes), draft.Revision
		out.Published = view.PublishedVersion > 0
		pending := map[string][]product.Issue{}
		for _, p := range view.Readiness {
			pending[p.ProductID] = p.Issues
		}
		made, err := loadMade(r.Context(), tx)
		if err != nil {
			return err
		}
		rows, err := tx.Query(r.Context(), `SELECT id::text, kind, summary, created_at FROM import_batch ORDER BY created_at DESC LIMIT 20`)
		if err != nil {
			return err
		}
		for rows.Next() {
			var b batch
			if err := rows.Scan(&b.ID, &b.Kind, &b.Summary, &b.At); err != nil {
				rows.Close()
				return err
			}
			out.Batches = append(out.Batches, b)
		}
		rows.Close()
		if err := rows.Err(); err != nil {
			return err
		}
		irows, err := tx.Query(r.Context(), `SELECT ref, updated_at FROM import_item ORDER BY ref`)
		if err != nil {
			return err
		}
		defer irows.Close()
		for irows.Next() {
			var it item
			if err := irows.Scan(&it.Ref, &it.UpdatedAt); err != nil {
				return err
			}
			m := made[it.Ref]
			it.ProductID, it.Where, it.Source = m.ProductID, "removed_by_shop", m.Source
			it.Pending = append([]product.Issue{}, pending[m.ProductID]...)
			for _, t := range draft.Document.ProductTypes {
				if t.ID == m.ProductID {
					it.Where = "unchanged_since_import"
					if importer.Hash(t) != m.ContentHash {
						it.Where = "edited_by_shop"
					}
				}
			}
			out.Products = append(out.Products, it)
		}
		return irows.Err()
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
