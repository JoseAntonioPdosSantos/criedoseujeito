package httpapi

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/product"
)

// The shop's side of the model library (decision 0013): see the models, copy
// one into the catalogue, and take a newer version of a copy a piece at a time.

// seedShop gives a new shop its first draft with a copy of every library model.
// The shop exists either way; if this fails it is logged and the shop can still
// add the models by hand from its library page.
func (s *server) seedShop(r *http.Request, slug string) {
	var id string
	if err := s.pool.QueryRow(r.Context(), `SELECT id FROM tenant WHERE slug = $1`, slug).Scan(&id); err == nil {
		err = db.WithTenant(r.Context(), s.pool, id, func(tx pgx.Tx) error { return catalog.SeedDraft(r.Context(), tx) })
		if err != nil {
			s.log.Error("seed the library models", "slug", slug, "err", err)
		}
	} else {
		s.log.Error("seed the library models: find the shop", "slug", slug, "err", err)
	}
}

// vocabView is what the editors need of the platform's fixed lists.
type vocabView struct {
	Looks     map[string][]string `json:"looks"`
	Allergens []string            `json:"allergens"`
}

func vocab() vocabView { return vocabView{Looks: catalog.Looks, Allergens: catalog.Allergens} }

func (s *server) shopLibrary(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := struct {
		Models []catalog.LibraryEntry `json:"models"`
		Vocab  vocabView              `json:"vocab"`
	}{Vocab: vocab()}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		models, err := catalog.Library(r.Context(), tx)
		if err != nil {
			return err
		}
		out.Models = draft.Document.Entries(models)
		return nil
	})
	if err != nil {
		s.catalogError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) libraryAdd(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "LIBRARY_MODEL_ADDED", func(tx pgx.Tx) error {
		models, err := catalog.Library(r.Context(), tx)
		if err != nil {
			return err
		}
		var model *catalog.Model
		for i := range models {
			if models[i].Key == r.PathValue("key") {
				model = &models[i]
			}
		}
		if model == nil {
			return catalog.ErrNoModel
		}
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		if !draft.Document.AddModel(*model) {
			return errModelThere
		}
		_, err = catalog.SaveDraft(r.Context(), tx, draft.Revision, draft.Document)
		return err
	})
	s.libraryReply(w, r, err, http.StatusCreated, nil)
}

func (s *server) libraryChanges(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out struct {
		Changes       []product.Change `json:"changes"`
		LatestVersion int              `json:"latestVersion"`
	}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		out.Changes, out.LatestVersion, err = draft.Document.ModelChanges(r.Context(), tx, r.PathValue("key"))
		return err
	})
	if out.Changes == nil {
		out.Changes = []product.Change{}
	}
	s.libraryReply(w, r, err, http.StatusOK, out)
}

func (s *server) libraryApply(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		IDs []string `json:"ids"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out struct {
		Applied []string `json:"applied"`
	}
	err := s.shopTx(r, p, "LIBRARY_MODEL_UPDATED", func(tx pgx.Tx) (err error) {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		if out.Applied, err = draft.Document.ApplyModel(r.Context(), tx, r.PathValue("key"), in.IDs); err != nil {
			return err
		}
		_, err = catalog.SaveDraft(r.Context(), tx, draft.Revision, draft.Document)
		return err
	})
	s.libraryReply(w, r, err, http.StatusOK, out)
}

var errModelThere = errors.New("library: the shop already has this model")

func (s *server) libraryReply(w http.ResponseWriter, r *http.Request, err error, status int, body any) {
	switch {
	case errors.Is(err, catalog.ErrNoModel), errors.Is(err, pgx.ErrNoRows):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Modelo não encontrado")
	case errors.Is(err, errModelThere):
		problem(w, r, http.StatusConflict, "ALREADY_THERE", "Você já tem este modelo.")
	case err != nil:
		s.catalogError(w, r, err)
	case body == nil:
		w.WriteHeader(status)
	default:
		writeJSON(w, status, body)
	}
}
