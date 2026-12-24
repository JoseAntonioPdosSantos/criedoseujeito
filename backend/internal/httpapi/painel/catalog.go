package painel

import (
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/safety"
)

type catalogView struct {
	Draft            catalog.Version `json:"draft"`
	PublishedVersion int             `json:"publishedVersion"` // 0: none yet
	// Problems are what still blocks publication.
	Problems []string `json:"problems"`
	// Issues are the same blockers, structured: the panel acts on codes and ids,
	// never on the sentences.
	Issues []product.Issue `json:"issues"`
	// Readiness is how ready each product is, on or off.
	Readiness []catalog.ProductReadiness `json:"readiness"`
	// Changes are what the saved draft has that customers do not see yet.
	Changes []catalog.Change `json:"changes"`
	// Unpublished is false when publishing the draft would change nothing.
	Unpublished bool `json:"unpublished"`
}

func viewCatalog(r *http.Request, tx pgx.Tx) (catalogView, error) {
	v := catalogView{Problems: []string{}, Issues: []product.Issue{}, Readiness: []catalog.ProductReadiness{}, Changes: []catalog.Change{}}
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
	v.Unpublished = live == nil || catalog.Differs(*live, v.Draft.Document)
	var invalid *catalog.ValidationError
	if errors.As(v.Draft.Document.Publishable(), &invalid) {
		v.Problems, v.Issues = invalid.Problems, invalid.Issues
	}
	v.Readiness = v.Draft.Document.Readiness(live)
	// A photo is a suggestion, never a requirement: the products that have none say so.
	rows, err := tx.Query(r.Context(), `SELECT DISTINCT split_part(product_id, '.', 1) FROM product_image WHERE octet_length(content) > 0`)
	if err != nil {
		return v, err
	}
	withPhoto := map[string]bool{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return v, err
		}
		withPhoto[id] = true
	}
	rows.Close()
	for i := range v.Readiness {
		if r := &v.Readiness[i]; !withPhoto[r.ProductID] {
			issue := product.Issue{Code: "photo.missing", Severity: product.Suggestion, Category: product.CatProduct, Resolution: product.ResNavigate,
				ProductID: r.ProductID, Message: "Uma foto ajuda o cliente a escolher"}
			issue.ID = "photo.missing|" + r.ProductID + "||"
			r.Issues = append(r.Issues, issue)
		}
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
		s.CatalogError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// presetsReview tells, product by product, which presets of the draft cannot be
// offered today and why (an option turned off or removed, a rule, a limit). The
// customer does not see those presets; the panel shows them so the shop fixes them.
func (s *server) presetsReview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := struct {
		Review map[string]map[string]string `json:"review"`
	}{Review: map[string]map[string]string{}}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		draft, err := catalog.Draft(r.Context(), tx)
		if errors.Is(err, catalog.ErrNotPublished) || errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return err
		}
		for _, t := range draft.Document.ProductTypes {
			if why := t.Review(); len(why) > 0 {
				out.Review[t.ID] = why
			}
		}
		return nil
	})
	if err != nil {
		s.CatalogError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// presetEstimate is what the panel shows while the shop sets a preset: the price,
// what is missing and the allergens of the configuration, from the product in the
// draft and the same engine the customer's price comes from. Nothing is saved.
func (s *server) presetEstimate(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ProductID string            `json:"productId"`
		Selection product.Selection `json:"selection"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	var out struct {
		Problem   string            `json:"problem,omitempty"`
		UnitCents *int64            `json:"unitCents"`
		Complete  bool              `json:"complete"`
		Partial   bool              `json:"partial"`
		Missing   []string          `json:"missing"`
		Allergens product.Allergens `json:"allergens"`
		WeightG   int               `json:"weightG"`
	}
	out.Missing = []string{}
	notFound := false
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		i := slices.IndexFunc(draft.Document.ProductTypes, func(t product.Type) bool { return t.ID == in.ProductID })
		if i < 0 {
			notFound = true
			return nil
		}
		t := draft.Document.ProductTypes[i]
		// The shop sees the product as the customer would be offered it.
		offered, ok := product.Offer(t)
		if !ok {
			out.Problem = "o produto não está pronto para a venda (confira opções, preços e se está ligado)"
			return nil
		}
		res, err := product.Compute(offered, offered.Start(in.Selection), catalog.Allergens)
		var choice *product.ChoiceError
		switch {
		case errors.As(err, &choice):
			out.Problem = choice.Message
			return nil
		case err != nil:
			return err
		}
		out.Complete, out.Partial, out.Missing, out.Allergens, out.WeightG = res.Complete, res.Partial, res.Missing, res.Allergens, res.WeightG
		if res.Complete && !res.Partial {
			out.UnitCents = &res.UnitCents
		}
		return nil
	})
	switch {
	case err != nil:
		s.CatalogError(w, r, err)
	case notFound:
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Produto não encontrado")
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

func (s *server) putCatalog(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int              `json:"revision"`
		Document catalog.Document `json:"document"`
	}
	if !comum.DecodeUpTo(w, r, &in, maxCatalog) {
		return
	}
	var out catalogView
	err := s.shopTx(r, p, "CATALOG_SAVED", func(tx pgx.Tx) (err error) {
		// The plan limits how many products a shop has. A shop already above the limit
		// keeps what it has; it only cannot add more (decision 0027).
		cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
		if err != nil {
			return err
		}
		have, err := catalogDraftCount(r, tx)
		if err != nil {
			return err
		}
		if err := productsLimit(cur.Limits.MaxProducts, have, len(in.Document.ProductTypes)); err != nil {
			return err
		}
		// Who reviewed the allergens of what, and when, is recorded here, never taken from the browser.
		var stored []*catalog.Document
		if live, perr := catalog.Published(r.Context(), tx); perr == nil && live.Version > 0 {
			stored = append(stored, &live.Document)
		}
		if prev, perr := catalog.Draft(r.Context(), tx); perr == nil {
			stored = append(stored, &prev.Document)
		}
		catalog.StampReviews(&in.Document, p.Email, time.Now(), stored...)
		if _, err := catalog.SaveDraft(r.Context(), tx, in.Revision, in.Document); err != nil {
			return err
		}
		// The photos of a preset or product taken out of the draft go with it.
		if err := prunePhotos(r, tx, in.Document, "draft"); err != nil {
			return err
		}
		out, err = viewCatalog(r, tx)
		return err
	})
	if err != nil {
		s.CatalogError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) publishCatalog(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int `json:"revision"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	var out catalogView
	err := s.shopTx(r, p, "CATALOG_PUBLISHED", func(tx pgx.Tx) (err error) {
		_, err = catalog.Publish(r.Context(), tx, in.Revision, p.UserID)
		// A change of photos alone has no catalogue draft to publish (or one equal to
		// what is in force): the publication is then the photos.
		if errors.Is(err, catalog.ErrNoChanges) || (errors.Is(err, catalog.ErrConflict) && in.Revision == 0) {
			var n int
			if qerr := tx.QueryRow(r.Context(), `SELECT count(*) FROM product_image WHERE state = 'draft'`).Scan(&n); qerr != nil {
				return qerr
			}
			if n > 0 {
				err = nil
			}
		}
		if err != nil {
			return err
		}
		if err := promotePhotos(r, tx); err != nil {
			return err
		}
		if err := safety.Emit(r.Context(), tx, p.TenantID, comum.Info(r).ID, safety.CatalogPublished, "panel", nil); err != nil {
			return err
		}
		live, err := catalog.Published(r.Context(), tx)
		if err != nil {
			return err
		}
		if err := prunePhotos(r, tx, live.Document, "published"); err != nil {
			return err
		}
		out, err = viewCatalog(r, tx)
		return err
	})
	if err != nil {
		s.CatalogError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// catalogDraftCount is how many products the draft has now.
func catalogDraftCount(r *http.Request, tx pgx.Tx) (int, error) {
	d, err := catalog.Draft(r.Context(), tx)
	if err != nil {
		return 0, err
	}
	return len(d.Document.ProductTypes), nil
}
