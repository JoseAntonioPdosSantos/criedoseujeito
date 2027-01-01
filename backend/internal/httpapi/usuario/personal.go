package usuario

// The person's own space of preferences, favorites and dates (decision 0068). Everything asks for a session with
// e-mail and password and the e-mail confirmed, and answers 404 while the function is off.

import (
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/personal"
)

type fullHandler func(w http.ResponseWriter, r *http.Request, a account.Account)

// fullSession is who may use what is of the account alone.
func (s *server) ownSession(w http.ResponseWriter, r *http.Request) (account.Account, bool) {
	a, _, ok := s.accountOf(w, r)
	if !ok || needsPassword(w, r, a) {
		return a, false
	}
	if !a.EmailVerified {
		comum.Problem(w, r, http.StatusForbidden, "EMAIL_UNCONFIRMED", "Confirme o seu e-mail para usar isto.")
		return a, false
	}
	w.Header().Set("Cache-Control", "no-store")
	return a, true
}

// flagged answers 404 while a function is off, before anything else, and then asks for a full session.
func (s *server) flagged(name string, next fullHandler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !feature.On(r.Context(), s.Pool, name) {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			return
		}
		if a, ok := s.ownSession(w, r); ok {
			next(w, r, a)
		}
	}
}

// accountFeatures tells the account page which sections exist here; none of them is mentioned while off.
func (s *server) accountFeatures(w http.ResponseWriter, r *http.Request) {
	if _, _, ok := s.accountOf(w, r); !ok {
		return
	}
	out := map[string]bool{}
	for _, name := range feature.Names {
		if feature.On(r.Context(), s.Pool, name) {
			out[name] = true
		}
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) personalRoutes(mux comum.Mux) {
	mux.HandleFunc("GET /api/v1/account/features", s.accountFeatures)
	on := func(h fullHandler) http.HandlerFunc { return s.flagged(feature.Personal, h) }
	mux.HandleFunc("GET /api/v1/account/personal", on(s.personalShow))
	mux.HandleFunc("PUT /api/v1/account/personal/consents", on(s.personalConsent))
	mux.HandleFunc("PUT /api/v1/account/personal/preferences", on(s.personalPreferences))
	mux.HandleFunc("POST /api/v1/account/personal/favorites", on(s.personalFavorite))
	mux.HandleFunc("DELETE /api/v1/account/personal/favorites/{id}", on(s.personalUnfavorite))
	mux.HandleFunc("PUT /api/v1/account/personal/occasions", on(s.personalOccasion))
	mux.HandleFunc("DELETE /api/v1/account/personal/occasions/{id}", on(s.personalForgetOccasion))
	mux.HandleFunc("GET /api/v1/account/orders/{shop}/{protocol}/repeat", on(s.personalRepeat))
}

func (s *server) personalError(w http.ResponseWriter, r *http.Request, err error) {
	var field *personal.FieldError
	switch {
	case errors.As(err, &field):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", field.Message,
			map[string]string{"field": field.Field, "message": field.Message})
	case errors.Is(err, personal.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, personal.ErrConsent):
		comum.Problem(w, r, http.StatusConflict, "CONSENT_NEEDED", "Falta a sua autorização para isto")
	case errors.Is(err, personal.ErrNotice):
		comum.Problem(w, r, http.StatusConflict, "NOTICE_CHANGED", "O aviso mudou. Recarregue a página e leia de novo.")
	case errors.Is(err, personal.ErrTooMany):
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY", "Você chegou ao limite. Apague algum antes.")
	case errors.Is(err, personal.ErrStale):
		comum.Problem(w, r, http.StatusConflict, "VERSION_CONFLICT", "Isto mudou em outro lugar. Recarregue a página.")
	default:
		s.Fail(w, r, err)
	}
}

func (s *server) done(w http.ResponseWriter, r *http.Request, err error, fail func(http.ResponseWriter, *http.Request, error)) {
	if err != nil {
		fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) personalShow(w http.ResponseWriter, r *http.Request, a account.Account) {
	state, err := personal.Read(r.Context(), s.Pool, a.ID, time.Now())
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, state)
}

func (s *server) personalConsent(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in struct {
		Purpose, Notice string
		Granted         bool
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := personal.Consent(r.Context(), s.Pool, a.ID, in.Purpose, in.Notice, in.Granted)
	if err == nil {
		s.Record(r, a.ID, "personal.consent", true)
	}
	s.done(w, r, err, s.personalError)
}

func (s *server) personalPreferences(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in personal.Preferences
	if comum.Decode(w, r, &in) {
		s.done(w, r, personal.SavePreferences(r.Context(), s.Pool, a.ID, in), s.personalError)
	}
}

func (s *server) personalFavorite(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in personal.Favorite
	if !comum.Decode(w, r, &in) {
		return
	}
	f, err := personal.AddFavorite(r.Context(), s.Pool, a.ID, in)
	if err != nil {
		s.personalError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, f)
}

func (s *server) personalUnfavorite(w http.ResponseWriter, r *http.Request, a account.Account) {
	s.done(w, r, personal.RemoveFavorite(r.Context(), s.Pool, a.ID, r.PathValue("id")), s.personalError)
}

func (s *server) personalOccasion(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in personal.Occasion
	if !comum.Decode(w, r, &in) {
		return
	}
	o, err := personal.SaveOccasion(r.Context(), s.Pool, a.ID, in)
	if err != nil {
		s.personalError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, o)
}

func (s *server) personalForgetOccasion(w http.ResponseWriter, r *http.Request, a account.Account) {
	s.done(w, r, personal.RemoveOccasion(r.Context(), s.Pool, a.ID, r.PathValue("id")), s.personalError)
}

// orderOfMine finds an order of the person, by the same ties as the history; every other one is not found.
func (s *server) orderOfMine(r *http.Request, a account.Account, slug, protocol string, fn func(pgx.Tx, account.Bond, ordering.Order) error) error {
	bonds, err := s.Accounts.Bonds(r.Context(), a.ID)
	if err != nil {
		return err
	}
	i := slices.IndexFunc(bonds, func(b account.Bond) bool { return b.Slug == slug && a.Sees(b.TenantID) })
	if i < 0 {
		return ordering.ErrNotFound
	}
	return db.WithTenant(r.Context(), s.Pool, bonds[i].TenantID, func(tx pgx.Tx) error {
		o, _, err := ordering.OfProtocol(r.Context(), tx, bonds[i].LinkID, protocol, time.Now())
		if err != nil {
			return err
		}
		return fn(tx, bonds[i], o)
	})
}

func (s *server) personalRepeat(w http.ResponseWriter, r *http.Request, a account.Account) {
	var out personal.Repeat
	err := s.orderOfMine(r, a, r.PathValue("shop"), r.PathValue("protocol"), func(tx pgx.Tx, _ account.Bond, o ordering.Order) (err error) {
		out, err = personal.Compare(r.Context(), tx, o)
		return err
	})
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
