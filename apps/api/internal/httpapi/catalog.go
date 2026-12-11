package httpapi

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"meucake/api/internal/attendance"
	"meucake/api/internal/catalog"
	"meucake/api/internal/identity"
	"meucake/api/internal/pricing"
)

type catalogView struct {
	Draft            catalog.Version `json:"draft"`
	PublishedVersion int             `json:"publishedVersion"` // 0: none yet
	// Problems are what still blocks publication.
	Problems []string `json:"problems"`
	// Changes are what the saved draft has that customers do not see yet.
	Changes []catalog.Change `json:"changes"`
}

func viewCatalog(r *http.Request, tx pgx.Tx) (catalogView, error) {
	v := catalogView{Problems: []string{}, Changes: []catalog.Change{}}
	var err error
	if v.Draft, err = catalog.Draft(r.Context(), tx); err != nil {
		return v, err
	}
	published, err := catalog.Published(r.Context(), tx)
	if err != nil && !errors.Is(err, catalog.ErrNotPublished) {
		return v, err
	}
	v.PublishedVersion = published.Version
	var live *catalog.Document
	if published.Version > 0 {
		live = &published.Document
	}
	if changes := catalog.Pending(live, &v.Draft.Document); changes != nil {
		v.Changes = changes
	}
	var invalid *catalog.ValidationError
	if errors.As(v.Draft.Document.Publishable(), &invalid) {
		v.Problems = invalid.Problems
	}
	return v, nil
}

func (s *server) getCatalog(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out catalogView
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		out, err = viewCatalog(r, tx)
		return err
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) putCatalog(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int              `json:"revision"`
		Document catalog.Document `json:"document"`
	}
	if !decodeUpTo(w, r, &in, maxCatalog) {
		return
	}
	var out catalogView
	err := s.shopTx(r, p, "CATALOG_SAVED", func(tx pgx.Tx) (err error) {
		if _, err := catalog.SaveDraft(r.Context(), tx, in.Revision, in.Document); err != nil {
			return err
		}
		out, err = viewCatalog(r, tx)
		return err
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) publishCatalog(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int `json:"revision"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out catalogView
	err := s.shopTx(r, p, "CATALOG_PUBLISHED", func(tx pgx.Tx) (err error) {
		if _, err := catalog.Publish(r.Context(), tx, in.Revision, p.UserID); err != nil {
			return err
		}
		out, err = viewCatalog(r, tx)
		return err
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

// previewDraft lets the shop try prices before publishing them.
func (s *server) previewDraft(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in pricing.Selection
	if !decode(w, r, &in) {
		return
	}
	var out pricing.Result
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		out, err = pricing.Compute(&draft.Document, in)
		return err
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) publicCatalog(w http.ResponseWriter, r *http.Request) {
	var out struct {
		catalog.Version
		// Popular are the options this shop's customers choose most, for long lists.
		Popular []string `json:"popular"`
	}
	err := s.links.Within(r.Context(), customerToken(r), func(tx pgx.Tx, _ attendance.Customer) error {
		v, err := catalog.Published(r.Context(), tx)
		out.Version = catalog.Version{Version: v.Version, Document: v.Document.Offered()}
		if err != nil {
			return err
		}
		out.Popular, err = catalog.PopularIDs(r.Context(), tx, 2, 40)
		return err
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

// pricePreview prices what the customer is building. The request carries only
// ids; shop and prices come from the session and the published catalogue. The
// cake's fields stay at the top level, as before, and the answer keeps the
// cake's price at the top; "cart" has the whole order.
func (s *server) pricePreview(w http.ResponseWriter, r *http.Request) {
	var in struct {
		pricing.Selection
		Extras []pricing.ExtraSelection `json:"extras"`
	}
	if !decode(w, r, &in) {
		return
	}
	token := customerToken(r)
	if !s.byPrice.Allow(token) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas consultas. Aguarde alguns minutos.")
		return
	}
	var out struct {
		pricing.Result
		CatalogVersion int                `json:"catalogVersion"`
		Cart           pricing.CartResult `json:"cart"`
	}
	cart := pricing.Cart{Selection: in.Selection, Extras: in.Extras}
	err := s.links.Within(r.Context(), token, func(tx pgx.Tx, _ attendance.Customer) error {
		v, err := catalog.Published(r.Context(), tx)
		if err != nil {
			return err
		}
		out.CatalogVersion = v.Version
		if out.Cart, err = pricing.ComputeCart(&v.Document, cart); err != nil {
			return err
		}
		if out.Cart.Cake != nil {
			out.Result = *out.Cart.Cake
		} else {
			out.Result = pricing.Result{Lines: []pricing.Line{}, Missing: []string{}}
		}
		return nil
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) catalogError(w http.ResponseWriter, r *http.Request, err error) {
	var invalid *catalog.ValidationError
	var choice *pricing.ChoiceError
	switch {
	case errors.As(err, &invalid):
		details := make([]map[string]string, len(invalid.Problems))
		for i, message := range invalid.Problems {
			details[i] = map[string]string{"message": message}
		}
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Catálogo incompleto ou inválido", details...)
	case errors.As(err, &choice):
		problem(w, r, http.StatusUnprocessableEntity, "INVALID_CHOICE", "Escolha indisponível",
			map[string]string{"field": choice.Field, "message": choice.Message})
	case errors.Is(err, catalog.ErrConflict):
		problem(w, r, http.StatusConflict, "CATALOG_CHANGED", "O rascunho mudou em outra tela. Recarregue a página.")
	case errors.Is(err, catalog.ErrNotPublished):
		problem(w, r, http.StatusNotFound, "NOT_PUBLISHED", "A confeitaria ainda está preparando o cardápio")
	default:
		s.linkError(w, r, err)
	}
}
