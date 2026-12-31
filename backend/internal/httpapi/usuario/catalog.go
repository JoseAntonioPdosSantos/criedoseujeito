package usuario

import (
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/safety"
)

func (s *server) publicCatalog(w http.ResponseWriter, r *http.Request) {
	var out struct {
		catalog.Version
		// Popular are the options this shop's customers choose most, for long lists.
		Popular []string `json:"popular"`
		// Photos are the shop's photo of each product that has one, by product.
		Photos map[string]string `json:"photos"`
	}
	who, ok := s.whoChooses(w, r)
	if !ok {
		return
	}
	err := s.Links.Within(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		choice, err := s.choice(r, tx, c, who)
		if err != nil {
			return err
		}
		v, err := catalog.Shown(r.Context(), tx, c.Preview)
		if err != nil {
			return err
		}
		if choice != nil {
			v.Document = choice.Shape(v.Document)
		}
		out.Version = catalog.Version{Version: v.Version, Document: v.Document.Offered()}
		out.Popular, err = catalog.PopularIDs(r.Context(), tx, 2, 40)
		if err != nil {
			return err
		}
		return s.fillPhotos(r, tx, &out.Photos)
	})
	if err != nil {
		s.choiceError(w, r, who, err, s.CatalogError)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// pricePreview prices what the customer is building. The request carries only
// ids; shop and prices come from the session and the published catalogue.
func (s *server) pricePreview(w http.ResponseWriter, r *http.Request) {
	var in struct {
		pricing.Selection
		Extras []pricing.ExtraSelection `json:"extras"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	token := comum.CustomerToken(r)
	if !s.byPrice.Allow(token) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas consultas. Aguarde alguns minutos.")
		return
	}
	var out struct {
		CatalogVersion int                `json:"catalogVersion"`
		Cart           pricing.CartResult `json:"cart"`
	}
	cart := pricing.Cart{Selection: in.Selection, Extras: in.Extras}
	who, ok := s.whoChooses(w, r)
	if !ok {
		return
	}
	err := s.Links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) error {
		choice, err := s.choice(r, tx, c, who)
		if err != nil {
			return err
		}
		v, err := catalog.Shown(r.Context(), tx, c.Preview)
		if err != nil {
			return err
		}
		if choice != nil {
			v.Document = choice.Shape(v.Document)
		}
		out.CatalogVersion = v.Version
		out.Cart, err = pricing.ComputeCart(&v.Document, cart)
		if err == nil && !c.Preview {
			// One customer, one mark a day: that they built something is all that is kept.
			var tenantID string
			if err := tx.QueryRow(r.Context(), `SELECT nullif(current_setting('app.tenant_id', true), '')`).Scan(&tenantID); err != nil {
				return err
			}
			mark := s.Vault.Mark("visitor", time.Now().UTC().Format("2006-01-02")+"|"+tenantID+"|"+c.LinkID)
			if err := safety.Visit(r.Context(), tx, tenantID, mark[:16], true); err != nil {
				return err
			}
		}
		for i := range out.Cart.Extras {
			out.Cart.Extras[i].Snapshot = nil // the frozen copy, with prices and points, is the order's
		}
		return err
	})
	if err != nil {
		s.choiceError(w, r, who, err, s.CatalogError)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
