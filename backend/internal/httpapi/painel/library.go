package painel

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/product"
)

func (s *server) shopLibrary(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := struct {
		Models []catalog.LibraryEntry `json:"models"`
		Vocab  comum.VocabView        `json:"vocab"`
	}{Vocab: comum.Vocab()}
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
		s.CatalogError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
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
	if !comum.Decode(w, r, &in) {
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
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Modelo não encontrado")
	case errors.Is(err, errModelThere):
		comum.Problem(w, r, http.StatusConflict, "ALREADY_THERE", "Você já tem este modelo.")
	case err != nil:
		s.CatalogError(w, r, err)
	case body == nil:
		w.WriteHeader(status)
	default:
		comum.WriteJSON(w, status, body)
	}
}
