package usuario

// Which shops may write to the person (decision 0070). The yes is given shop by shop, by who has the account with a
// password; it can be taken back with the function off, and from any message, without signing in.

import (
	"errors"
	"net/http"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/httpapi/comum"
)

func (s *server) growthRoutes(mux comum.Mux) {
	mux.HandleFunc("GET /api/v1/account/marketing", s.flagged(feature.Growth, s.marketingChoices))
	mux.HandleFunc("PUT /api/v1/account/marketing", s.marketingChoose)
}

func (s *server) marketingChoices(w http.ResponseWriter, r *http.Request, a account.Account) {
	shops, err := growth.Choices(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"shops": shops, "notice": growth.NoticeVersion})
}

func (s *server) marketingChoose(w http.ResponseWriter, r *http.Request) {
	a, ok := s.ownSession(w, r)
	var in struct {
		Shop, Notice string
		Granted      bool
	}
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	if in.Granted {
		if !feature.On(r.Context(), s.Pool, feature.Growth) {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			return
		}
		if in.Notice != growth.NoticeVersion {
			comum.Problem(w, r, http.StatusConflict, "NOTICE_CHANGED", "O aviso mudou. Recarregue a página e leia de novo.")
			return
		}
	}
	err := growth.Choose(r.Context(), s.Pool, a.ID, in.Shop, in.Granted)
	if errors.Is(err, growth.ErrNotFound) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	}
	s.done(w, r, err, s.Fail)
}
