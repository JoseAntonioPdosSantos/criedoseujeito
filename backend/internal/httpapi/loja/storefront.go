package loja

import (
	"context"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/branding"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/shoplife"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/whatsapp"
)

// The shop's public window (decision 0021): /{slug} shows who the shop is and
// what it makes, and sends the person to the shop's WhatsApp, where the bot
// answers with a link that is theirs alone. Nothing here takes an order, opens
// a session or shows a price; the shop is found by the address, which is public
// on purpose, and only what the shop published is read.

type storefrontProduct struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Summary string `json:"summary,omitempty"`
	Drawing string `json:"drawing,omitempty"`
	// Category is the heading the shop put the product under; empty means none.
	Category string `json:"category,omitempty"`
	// PhotoURL is the shop's photo of the product, when it sent one.
	PhotoURL string `json:"photoUrl,omitempty"`
	// BaseCents is the published base price, shown as "preço base"; the price of
	// an order is still the server's, from the choices made. Zero is no base
	// price (the price follows the choices), never a price of zero.
	BaseCents int64 `json:"baseCents,omitempty"`
	// OnRequest: the shop prices it with each customer ("valor combinado").
	OnRequest bool `json:"onRequest,omitempty"`
	// buildable: it has a drawing, so it is built step by step in the builder; cake: what is built is a cake.
	buildable, cake bool
	// order is the product's place in the shop's own order.
	order int
}

type storefrontCategory struct {
	Name  string `json:"name"`
	Count int    `json:"count"`
}

type priceRange struct {
	MinCents int64 `json:"minCents"`
	MaxCents int64 `json:"maxCents"`
}

type storefrontBuilder struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Cake     bool   `json:"cake,omitempty"`
	Drawing  string `json:"drawing,omitempty"`
	PhotoURL string `json:"photoUrl,omitempty"`
}

type storefrontView struct {
	// Paused is said when the shop is seen but takes no new order (decision 0047).
	Paused    string `json:"paused,omitempty"`
	Slug      string `json:"slug"`
	Name      string `json:"name"`
	City      string `json:"city,omitempty"`
	About     string `json:"about,omitempty"`
	Instagram string `json:"instagramUrl,omitempty"`
	Label     string `json:"instagramLabel,omitempty"`
	WhatsApp  string `json:"whatsappUrl,omitempty"`
	// How the shop serves, in its own words.
	Address string `json:"address,omitempty"` // only when the owner chose to show it
	Pickup  string `json:"pickup,omitempty"`
	Hours   string `json:"hours,omitempty"`
	Payment string `json:"payment,omitempty"`
	Open    bool   `json:"open"`
	// Online says the shop's WhatsApp is connected, so it can send the code that
	// ordering from the page needs. Without it the page sends the person to chat.
	Online bool `json:"online"`
	// Direct: the visitor can prove the phone by writing to the platform, without typing it.
	Direct bool `json:"direct,omitempty"`
	// ProductCount is how many products the shop offers, whatever the filter.
	ProductCount int                  `json:"productCount"`
	Categories   []storefrontCategory `json:"categories"`
	// Featured are the shop's highlights: products it marked, offered today, at most three.
	Featured []storefrontProduct `json:"featured"`
	// Price is the span of base prices, only when at least two products have one
	// (a filter by price means nothing otherwise).
	Price    *priceRange   `json:"price,omitempty"`
	Branding branding.View `json:"branding"`
	// Template is how the page is arranged (decision 0056).
	Template string `json:"template"`
	// Builders are the products that open in the builder; empty means the page offers the catalogue.
	Builders []storefrontBuilder `json:"builders"`
	// HeroPhotoURL is a photo of the shop's own, for the top of the page.
	HeroPhotoURL string `json:"heroPhotoUrl,omitempty"`
	// DraftPreview: the shop's staff looking at the brand draft; the page sends nothing.
	DraftPreview bool `json:"draftPreview,omitempty"`
	// TestView: seen through a test link, which only looks.
	TestView bool `json:"testView,omitempty"`
}

// storefrontTenant finds an active shop by its address.
func (s *server) storefrontTenant(w http.ResponseWriter, r *http.Request) (string, bool) {
	return s.storefrontTenantWith(w, r, s.byStore)
}

// storefrontTenantWith is the same with the limiter that fits the request: the
// pictures of a page are many, so they have a wider one than its data.
func (s *server) storefrontTenantWith(w http.ResponseWriter, r *http.Request, limit *identity.Limiter) (string, bool) {
	if !limit.Allow(comum.ClientIP(r)) {
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas consultas em pouco tempo. Tente de novo em alguns minutos.")
		return "", false
	}
	var id string
	var public bool
	err := s.Pool.QueryRow(r.Context(), `SELECT t.id::text, `+shoplife.Visible+` FROM tenant t WHERE t.slug = $1 AND t.status = 'ATIVA'`, r.PathValue("slug")).Scan(&id, &public)
	if err == nil && !public && !s.ownShop(r, id) && !s.testVisit(r, id) {
		err = pgx.ErrNoRows // a shop not published looks like none, but to its own staff
	}
	if err != nil {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return "", false
	}
	return id, true
}

// ownShop says whether the request comes from the staff of this shop: the private preview before publishing.
func (s *server) ownShop(r *http.Request, tenantID string) bool {
	c, err := r.Cookie(comum.StaffCookie)
	if err != nil {
		return false
	}
	_, err = s.Identity.Authenticate(r.Context(), c.Value, tenantID)
	return err == nil
}

// draftViewer says whether this request asks to see the brand draft and comes from who may read it: the
// owner or the attendant of this shop. Anyone else gets the published page, as if they had not asked.
func (s *server) draftViewer(r *http.Request, tenantID string) bool {
	if r.URL.Query().Get("previa") != "rascunho" {
		return false
	}
	c, err := r.Cookie(comum.StaffCookie)
	if err != nil {
		return false
	}
	p, err := s.Identity.Authenticate(r.Context(), c.Value, tenantID)
	return err == nil && (p.Role == identity.RoleOwner || p.Role == identity.RoleAttendant)
}

func assetBase(slug string) string { return "/api/v1/public/shops/" + slug + "/branding/assets/" }

func (s *server) storefront(w http.ResponseWriter, r *http.Request) {
	id, ok := s.storefrontTenant(w, r)
	if !ok {
		return
	}
	test := s.testVisit(r, id) && !s.ownShop(r, id)
	if test {
		w.Header().Set("Cache-Control", "no-store")
	} else {
		s.visit(r, id, false)
	}
	draft := s.draftViewer(r, id)
	out := storefrontView{Categories: []storefrontCategory{}, Featured: []storefrontProduct{}, Builders: []storefrontBuilder{}, DraftPreview: draft, Online: s.WhatsApp.Status(r.Context(), id).State == whatsapp.StateConnected, Direct: s.PlatformNumber(r.Context()) != ""}
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		cfg, err := tenant.Get(r.Context(), tx)
		if err != nil {
			return err
		}
		if err := shoplife.Taking(r.Context(), tx); errors.Is(err, shoplife.ErrNotTaking) {
			out.Paused = shoplife.NotTaking
		} else if err != nil {
			return err
		}
		if test {
			// Once published, the link shows nothing anyone would not see: it is the shop as it is.
			var public bool
			if err := tx.QueryRow(r.Context(), `SELECT `+shoplife.Visible+` FROM tenant t WHERE t.id = $1::uuid`, id).Scan(&public); err != nil {
				return err
			}
			out.TestView = !public
		}
		out.Slug, out.Name, out.City, out.About = cfg.Slug, cfg.DisplayName, cfg.City, cfg.AboutText
		out.Pickup, out.Hours, out.Payment = cfg.Pickup, cfg.Hours, cfg.Payment
		company, err := tenant.GetCompany(r.Context(), tx)
		if err != nil {
			return err
		}
		if company.AddressPublic {
			out.Address = company.FormatAddress()
		}
		if cfg.InstagramEnabled {
			out.Instagram, out.Label = cfg.InstagramURL, cfg.InstagramLabel
		}
		digits := onlyDigits(cfg.Whatsapp)
		if digits == "" {
			// Not typed in the settings: the number the shop's WhatsApp is connected with.
			var device string
			if err := tx.QueryRow(r.Context(), `SELECT phone FROM chat_device WHERE tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid ORDER BY created_at LIMIT 1`).Scan(&device); err != nil && !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
			digits = onlyDigits(device)
		}
		if digits != "" {
			out.WhatsApp = "https://wa.me/" + digits + "?text=" + url.QueryEscape("menu")
		}
		pub, err := branding.Published(r.Context(), tx)
		if err != nil {
			return err
		}
		if draft {
			d, err := branding.GetDraft(r.Context(), tx)
			if err != nil {
				return err
			}
			pub = &branding.Revision{Version: d.Revision, Config: d.Config}
		}
		out.Branding = branding.Project(pub, assetBase(cfg.Slug), false)
		if draft && out.Branding.LogoURL != nil {
			u := *out.Branding.LogoURL + "&previa=rascunho" // the draft's logo may not be public yet
			out.Branding.LogoURL = &u
		}
		fallback, err := branding.DefaultTemplate(r.Context(), tx)
		if err != nil {
			return err
		}
		var chosen branding.Config
		if pub != nil {
			chosen = pub.Config
		}
		out.Template = branding.Template(chosen, fallback)
		items, featured, err := shopProducts(r, tx, cfg.Slug)
		switch {
		case errors.Is(err, catalog.ErrNotPublished):
			return nil // a shop still preparing its menu has a page, with no products
		case err != nil:
			return err
		}
		out.Open = true
		out.ProductCount = len(items)
		out.Categories = categoriesOf(items)
		out.Price = priceSpan(items)
		out.Builders = buildersOf(items)
		out.HeroPhotoURL = heroPhoto(featured, items)
		if featured != nil {
			out.Featured = featured
		}
		return nil
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if draft {
		w.Header().Set("Cache-Control", "no-store")
	} else if !test {
		w.Header().Set("Cache-Control", "no-cache")
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) storefrontAsset(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := s.storefrontTenantWith(w, r, s.byStoreAsset)
	if !ok {
		return
	}
	read := branding.ReadPublishedAsset
	if s.draftViewer(r, tenantID) {
		read = branding.ReadAsset
	}
	var a branding.Asset
	err := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) (err error) {
		a, err = read(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.BrandingError(w, r, err)
		return
	}
	comum.WriteAsset(w, a)
}

func onlyDigits(s string) string {
	var b strings.Builder
	for _, r := range s {
		if r >= '0' && r <= '9' {
			b.WriteRune(r)
		}
	}
	return b.String()
}

func contextWithTimeout(r *http.Request, d time.Duration) (context.Context, context.CancelFunc) {
	return context.WithTimeout(r.Context(), d)
}
