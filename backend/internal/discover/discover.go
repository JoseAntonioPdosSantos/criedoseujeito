// Package discover is the search between shops (decision 0067): a shop's own opt-in, what makes it eligible and what
// the public may read of it. It keeps no copy of the shop: the index holds where to look, and everything shown is
// read from the shop at the moment, so what the shop took down is gone at once. The web page and the assistants'
// tools use this package and no other ranking.
//
// Contracts for who builds on it: Shop and Product are the public view of a shop (nothing else of it may be shown),
// Search is the only way to list shops, Open reads one eligible shop by its public id.
package discover

import (
	"context"
	"crypto/rand"
	"errors"
	"math"
	"os"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/text/unicode/norm"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/scheduling"
	"criedoseujeito/api/internal/shoplife"
	"criedoseujeito/api/internal/tenant"
)

// On says whether the search is turned on here. Off, nothing of it answers.
func On() bool { return os.Getenv("MC_FEATURE_DISCOVER") == "on" }

// States of a shop in the search.
const (
	Off        = "OFF"        // the shop did not opt in
	Pending    = "PENDING"    // opted in, something is missing
	Eligible   = "ELIGIBLE"   // listed
	Ineligible = "INELIGIBLE" // not public, or not taking orders now
	Blocked    = "BLOCKED"    // taken out by the platform
)

// Profile is what the shop declares for the search. The rest comes from what it already keeps.
type Profile struct {
	OptedIn  bool `json:"optedIn"`
	Pickup   bool `json:"pickup"`
	Delivery bool `json:"delivery"`
	// RadiusKm is how far it delivers around the approximate position, besides the areas of the menu.
	RadiusKm  int      `json:"radiusKm"`
	Latitude  *float64 `json:"latitude"`
	Longitude *float64 `json:"longitude"`
	IBGECode  string   `json:"ibgeCode"`
}

// FieldError is something to fix; the message is shown.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

const thisShop = `nullif(current_setting('app.tenant_id', true), '')::uuid`

var ibge = regexp.MustCompile(`^([0-9]{7})?$`)

func (p Profile) normalize() (Profile, error) {
	p.IBGECode = strings.TrimSpace(p.IBGECode)
	switch {
	case !ibge.MatchString(p.IBGECode):
		return p, &FieldError{"ibgeCode", "O código do IBGE tem 7 números, ou fica em branco."}
	case p.RadiusKm < 0 || p.RadiusKm > 200:
		return p, &FieldError{"radiusKm", "O raio de entrega vai de 0 a 200 km."}
	case (p.Latitude == nil) != (p.Longitude == nil):
		return p, &FieldError{"latitude", "Informe a latitude e a longitude, ou deixe as duas em branco."}
	case p.OptedIn && !p.Pickup && !p.Delivery:
		return p, &FieldError{"pickup", "Marque retirada, entrega ou as duas."}
	}
	if p.Latitude != nil {
		// About a kilometre: a home is never pointed at.
		lat, lon := math.Round(*p.Latitude*100)/100, math.Round(*p.Longitude*100)/100
		if math.IsNaN(lat) || math.IsNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180 {
			return p, &FieldError{"latitude", "Coordenadas inválidas."}
		}
		p.Latitude, p.Longitude = &lat, &lon
	}
	if !p.Delivery {
		p.RadiusKm = 0
	}
	return p, nil
}

// Get reads the profile of the transaction's shop; one that never opted in is empty.
func Get(ctx context.Context, tx pgx.Tx) (p Profile, err error) {
	err = tx.QueryRow(ctx, `SELECT opted_in, pickup, delivery, radius_km, latitude::float8, longitude::float8, ibge_code FROM discovery_profile
		WHERE tenant_id = `+thisShop).Scan(&p.OptedIn, &p.Pickup, &p.Delivery, &p.RadiusKm, &p.Latitude, &p.Longitude, &p.IBGECode)
	if errors.Is(err, pgx.ErrNoRows) {
		err = nil
	}
	return p, err
}

// Save stores the profile, records who changed it and updates the index, in the shop's transaction. Opting out
// takes the shop out of the search at once.
func Save(ctx context.Context, tx pgx.Tx, userID string, in Profile) (Profile, error) {
	p, err := in.normalize()
	if err != nil {
		return p, err
	}
	was, err := Get(ctx, tx)
	if err != nil {
		return p, err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO discovery_profile (tenant_id, opted_in, pickup, delivery, radius_km, latitude, longitude, ibge_code)
		VALUES (`+thisShop+`, $1, $2, $3, $4, $5, $6, $7)
		ON CONFLICT (tenant_id) DO UPDATE SET opted_in = $1, pickup = $2, delivery = $3, radius_km = $4, latitude = $5, longitude = $6,
		  ibge_code = $7, updated_at = now()`, p.OptedIn, p.Pickup, p.Delivery, p.RadiusKm, p.Latitude, p.Longitude, p.IBGECode); err != nil {
		return p, err
	}
	action := "UPDATED"
	switch {
	case p.OptedIn && !was.OptedIn:
		action = "OPTED_IN"
	case !p.OptedIn && was.OptedIn:
		action = "OPTED_OUT"
	}
	if _, err := tx.Exec(ctx, `INSERT INTO discovery_event (tenant_id, user_id, action) VALUES (`+thisShop+`, $1, $2)`, userID, action); err != nil {
		return p, err
	}
	return p, Index(ctx, tx, p.OptedIn)
}

// Index writes where the transaction's shop is to be looked for, from its registration.
func Index(ctx context.Context, tx pgx.Tx, listed bool) error {
	company, err := tenant.GetCompany(ctx, tx)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return err
	}
	var id string
	if err := tx.QueryRow(ctx, `SELECT `+thisShop+`::text`).Scan(&id); err != nil {
		return err
	}
	return db.AsPlatform(ctx, tx, func() error {
		_, err := tx.Exec(ctx, `INSERT INTO discovery_listing (public_id, tenant_id, city_key, state, listed) VALUES ($1, $2, $3, $4, $5)
			ON CONFLICT (tenant_id) DO UPDATE SET city_key = $3, state = $4, listed = $5, updated_at = now()`,
			"lj_"+rand.Text(), id, CityKey(company.City), company.AddressState, listed)
		return err
	})
}

// Fold lowers a text and drops accents and repeated spaces, to compare places and words.
func Fold(s string) string {
	var b strings.Builder
	for _, r := range norm.NFD.String(strings.ToLower(s)) {
		if !unicode.Is(unicode.Mn, r) {
			b.WriteRune(r)
		}
	}
	return strings.Join(strings.Fields(b.String()), " ")
}

// CityKey is how a city is indexed and asked.
func CityKey(city string) string {
	k := Fold(city)
	if r := []rune(k); len(r) > 80 {
		k = string(r[:80])
	}
	return k
}

// Zone is a delivery area of the menu, with its fee; no fee means it is agreed with the shop.
type Zone struct {
	ID       string `json:"id"`
	Name     string `json:"nome"`
	FeeCents *int64 `json:"taxa_centavos"`
}

// Rating counts reviews of one origin; the two are never mixed.
type Rating struct {
	Count   int     `json:"quantidade"`
	Average float64 `json:"media"`
}

// Product is what the public may read of a product on offer.
type Product struct {
	ID       string `json:"produto"`
	Name     string `json:"nome"`
	Category string `json:"categoria,omitempty"`
	Summary  string `json:"descricao,omitempty"`
	// FromCents is the published base price, absent when the price follows the choices: never zero for unknown.
	FromCents  *int64 `json:"preco_base_centavos"`
	PerKgCents *int64 `json:"preco_por_kg_centavos"`
	OnRequest  bool   `json:"preco_sob_consulta"`
	LeadDays   int    `json:"antecedencia_minima_dias"`
	// Declared on any option; Unreviewed counts edible options whose allergens the shop did not review.
	Contains   []string `json:"alergenicos_declarados_em_opcoes"`
	MayContain []string `json:"pode_conter_declarado_em_opcoes"`
	Unreviewed int      `json:"opcoes_sem_revisao"`
	HasPhoto   bool     `json:"tem_foto"`
	// Customizable is a product the customer chooses something of before ordering.
	Customizable bool `json:"personalizavel"`
	// floor is what the product certainly costs at least, from what is published; nil when that cannot be said.
	// It only takes out of a search what is surely above a budget, and is never shown as a price.
	floor *int64
}

// Shop is what the public may read of a shop. The address appears only when the owner chose to show it.
type Shop struct {
	ID         string   `json:"loja"`
	Slug       string   `json:"endereco_da_vitrine"`
	Name       string   `json:"nome"`
	City       string   `json:"cidade"`
	State      string   `json:"uf"`
	District   string   `json:"bairro,omitempty"`
	Address    string   `json:"endereco,omitempty"`
	Pickup     bool     `json:"retirada"`
	Delivery   bool     `json:"entrega"`
	Zones      []Zone   `json:"regioes_de_entrega"`
	RadiusKm   int      `json:"raio_de_entrega_km,omitempty"`
	Categories []string `json:"categorias"`
	// Rating is of reviews tied to an order; External of the others. New means no review tied to an order.
	Rating         Rating `json:"avaliacoes_de_pedidos"`
	External       Rating `json:"avaliacoes_externas"`
	New            bool   `json:"loja_nova"`
	PhotoProductID string `json:"produto_da_foto,omitempty"`
	CatalogVersion int    `json:"versao_do_cardapio"`
	Timezone       string `json:"fuso"`
	Currency       string `json:"moeda"`
}

// Missing is something the shop still has to do to be listed.
type Missing struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// Loaded is a shop as read now, for the search and for the tools that serve it.
type Loaded struct {
	Shop     Shop
	Products []Product
	Profile  Profile
	Doc      catalog.Document
	Agenda   scheduling.Settings
}

// Status is where a shop stands in the search.
type Status struct {
	State   string    `json:"state"`
	Missing []Missing `json:"missing"`
}

// Load reads the transaction's shop and says where it stands. Loaded is complete only when the state is Eligible.
func Load(ctx context.Context, tx pgx.Tx) (l Loaded, st Status, err error) {
	st = Status{State: Off, Missing: []Missing{}}
	if l.Profile, err = Get(ctx, tx); err != nil {
		return l, st, err
	}
	var active, visible, accepting, blocked bool
	if err = tx.QueryRow(ctx, `SELECT t.slug, t.display_name, t.currency, t.timezone, t.status = 'ATIVA', `+shoplife.Visible+`, `+shoplife.Accepting+`,
		  t.blocked OR EXISTS (SELECT 1 FROM discovery_hold h WHERE h.tenant_id = t.id)
		FROM tenant t WHERE t.id = `+thisShop).Scan(&l.Shop.Slug, &l.Shop.Name, &l.Shop.Currency, &l.Shop.Timezone, &active, &visible, &accepting, &blocked); err != nil {
		return l, st, err
	}
	l.Shop.Currency = strings.TrimSpace(l.Shop.Currency)
	lack := func(code, message string) { st.Missing = append(st.Missing, Missing{code, message}) }

	company, err := tenant.GetCompany(ctx, tx)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return l, st, err
	}
	l.Shop.City, l.Shop.State, l.Shop.District = company.City, company.AddressState, company.AddressDistrict
	if company.AddressPublic {
		l.Shop.Address = company.FormatAddress()
	}
	if CityKey(company.City) == "" || company.AddressState == "" {
		lack("location", "Informe a cidade e o estado no cadastro da empresa.")
	}

	version, err := catalog.Published(ctx, tx)
	switch {
	case errors.Is(err, catalog.ErrNotPublished):
		lack("catalog", "Publique o cardápio.")
	case err != nil:
		return l, st, err
	default:
		l.Doc, l.Shop.CatalogVersion = version.Document, version.Version
		photos := map[string]bool{}
		rows, err := tx.Query(ctx, `SELECT product_id FROM product_image WHERE state = 'published'`)
		if err != nil {
			return l, st, err
		}
		ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
		if err != nil {
			return l, st, err
		}
		for _, id := range ids {
			photos[id] = true
		}
		l.Products = products(version.Document, photos)
		unreviewed := 0
		for _, p := range l.Products {
			unreviewed += p.Unreviewed
			if p.HasPhoto && l.Shop.PhotoProductID == "" {
				l.Shop.PhotoProductID = p.ID
			}
			if p.Category != "" && !slices.Contains(l.Shop.Categories, p.Category) {
				l.Shop.Categories = append(l.Shop.Categories, p.Category)
			}
		}
		if len(l.Products) == 0 {
			lack("products", "Deixe ao menos um produto completo à venda.")
		} else if l.Shop.PhotoProductID == "" {
			lack("photo", "Publique a foto de ao menos um produto à venda.")
		}
		if unreviewed > 0 {
			lack("allergens", "Revise os alergênicos de todas as opções comestíveis do que está à venda.")
		}
		for _, z := range version.Document.Zones {
			if z.Active {
				l.Shop.Zones = append(l.Shop.Zones, Zone{z.ID, z.Name, z.FeeCents})
			}
		}
	}

	l.Agenda, err = scheduling.Get(ctx, tx)
	switch {
	case errors.Is(err, scheduling.ErrNotSet), err == nil && l.Agenda.Days == [7]bool{}:
		lack("agenda", "Abra a agenda com ao menos um dia de atendimento.")
	case err != nil:
		return l, st, err
	}

	p := l.Profile
	l.Shop.Pickup, l.Shop.Delivery, l.Shop.RadiusKm = p.Pickup, p.Delivery, p.RadiusKm
	if !p.Delivery {
		l.Shop.Zones = nil
	}
	if !p.Pickup && !p.Delivery {
		lack("modality", "Marque retirada, entrega ou as duas.")
	}
	if p.Delivery && len(l.Shop.Zones) == 0 && (p.RadiusKm == 0 || p.Latitude == nil) {
		lack("delivery", "Para entrega, cadastre regiões no cardápio, ou informe o raio e a posição aproximada.")
	}

	summary, err := reputation.Summarize(ctx, tx, "")
	if err != nil {
		return l, st, err
	}
	l.Shop.Rating = Rating{summary.Linked.Count, summary.Linked.Average}
	l.Shop.External = Rating{summary.External.Count, summary.External.Average}
	l.Shop.New = summary.Linked.Count == 0
	if l.Shop.Zones == nil {
		l.Shop.Zones = []Zone{}
	}
	if l.Shop.Categories == nil {
		l.Shop.Categories = []string{}
	}

	switch {
	case blocked:
		st.State = Blocked
	case !p.OptedIn:
		st.State = Off
	case !active || !visible || !accepting:
		st.State = Ineligible
		lack("shop", "A loja precisa estar publicada e recebendo encomendas.")
	case len(st.Missing) > 0:
		st.State = Pending
	default:
		st.State = Eligible
	}
	return l, st, nil
}

func products(d catalog.Document, photos map[string]bool) []Product {
	out := []Product{}
	sorted := slices.Clone(d.ProductTypes)
	slices.SortStableFunc(sorted, func(a, b product.Type) int {
		if a.Position != b.Position {
			return a.Position - b.Position
		}
		return strings.Compare(Fold(a.Name), Fold(b.Name))
	})
	for _, t := range sorted {
		offered, ok := product.Offer(t)
		if !ok {
			continue
		}
		p := Product{ID: t.ID, Name: t.Name, Category: strings.TrimSpace(t.Category), Summary: t.Summary, OnRequest: t.PriceOnRequest,
			LeadDays: max(t.LeadDays, 1), Contains: []string{}, MayContain: []string{}, HasPhoto: photos[t.ID],
			Customizable: len(offered.Attributes) > 0}
		if !t.PriceOnRequest {
			if t.BaseCents != nil && *t.BaseCents > 0 {
				p.FromCents = t.BaseCents
			}
			if t.BasePerKgCents != nil && *t.BasePerKgCents > 0 {
				p.PerKgCents = t.BasePerKgCents
			}
		}
		if !t.PriceOnRequest {
			p.floor = floorOf(p.FromCents, p.PerKgCents, offered)
		}
		for _, a := range offered.Attributes {
			for _, o := range a.Options {
				p.Contains, p.MayContain = append(p.Contains, o.Contains...), append(p.MayContain, o.MayContain...)
				if o.Edible && !o.Reviewed {
					p.Unreviewed++
				}
			}
		}
		slices.Sort(p.Contains)
		slices.Sort(p.MayContain)
		p.Contains, p.MayContain = slices.Compact(p.Contains), slices.Compact(p.MayContain)
		out = append(out, p)
	}
	return out
}

// floorOf is the published base, or the price per kilo of the smallest size offered.
func floorOf(base, perKg *int64, offered product.Type) *int64 {
	if base != nil {
		return base
	}
	if perKg == nil {
		return nil
	}
	smallest := 0
	for _, a := range offered.Attributes {
		if a.Interaction != product.Size {
			continue
		}
		for _, o := range a.Options {
			if o.WeightG <= 0 {
				return nil
			}
			if smallest == 0 || o.WeightG < smallest {
				smallest = o.WeightG
			}
		}
	}
	if smallest == 0 {
		return nil
	}
	v := *perKg * int64(smallest) / 1000
	return &v
}

// ErrNotListed is a public id that is not a shop in the search now. It never says why.
var ErrNotListed = errors.New("discover: no such shop in the search")

// Open runs fn with one eligible shop, by its public id, in a read-only view of it. What is read is what is true
// now: a shop that opted out or was taken down is not found.
func Open(ctx context.Context, pool *pgxpool.Pool, publicID string, fn func(tx pgx.Tx, tenantID string, l Loaded) error) error {
	var tenantID string
	err := pool.QueryRow(ctx, `SELECT tenant_id::text FROM discovery_listing WHERE public_id = $1 AND listed`, publicID).Scan(&tenantID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotListed
	}
	if err != nil {
		return err
	}
	return db.ReadTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		l, st, err := Load(ctx, tx)
		if err != nil {
			return err
		}
		if st.State != Eligible {
			return ErrNotListed
		}
		l.Shop.ID = publicID
		return fn(tx, tenantID, l)
	})
}

// Today is the shop's date.
func (l Loaded) Today(now time.Time) time.Time { return scheduling.Day(now, l.Agenda.Location()) }

// Reindex follows a change of the shop's registration; it does nothing for a shop that was never in the search.
func Reindex(ctx context.Context, tx pgx.Tx) error {
	p, err := Get(ctx, tx)
	if err != nil {
		return err
	}
	var known bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM discovery_listing WHERE tenant_id = `+thisShop+`)`).Scan(&known); err != nil || !known {
		return err
	}
	return Index(ctx, tx, p.OptedIn)
}
