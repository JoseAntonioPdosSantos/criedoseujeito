package usuario

import (
	"errors"
	"net/http"
	"slices"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/pricing"
)

// Gifts, tastes and declared allergies (decision 0058). With the functions off every one of these routes answers
// 404, as if they did not exist. Allergies, and every consent or invitation that could let someone learn about
// them, ask for a session opened with the password: a link can be forwarded.
func (s *server) giftRoutes(mux comum.Mux) {
	mux.HandleFunc("GET /api/v1/account/gifts", s.gifted(gift.Features.Any, s.giftState))
	mux.HandleFunc("PUT /api/v1/account/gifts/consents", s.gifted(gift.Features.Any, s.giftConsent))
	mux.HandleFunc("POST /api/v1/account/gifts/later", s.gifted(gifts, s.giftLater))
	mux.HandleFunc("PUT /api/v1/account/gifts/tastes", s.gifted(gifts, s.giftTastes))
	mux.HandleFunc("POST /api/v1/account/gifts/invites", s.gifted(gifts, s.giftInvite))
	mux.HandleFunc("DELETE /api/v1/account/gifts/invites/{id}", s.gifted(gifts, s.giftEndInvite))
	mux.HandleFunc("POST /api/v1/account/gifts/redeem", s.gifted(gifts, s.giftRedeem))
	mux.HandleFunc("DELETE /api/v1/account/gifts/grants/{id}", s.gifted(gifts, s.giftEndPermission))
	mux.HandleFunc("POST /api/v1/account/gifts/grants/{id}/block", s.gifted(gifts, s.giftBlock))
	mux.HandleFunc("DELETE /api/v1/account/gifts/blocks/{id}", s.gifted(gifts, s.giftUnblock))
	mux.HandleFunc("GET /api/v1/account/health", s.gifted(health, s.healthShow))
	mux.HandleFunc("PUT /api/v1/account/health", s.gifted(health, s.healthSave))
	mux.HandleFunc("GET /api/v1/public/gifts", s.gifted(gift.Features.Any, s.giftChoices))
}

func gifts(f gift.Features) bool  { return f.Gifts }
func health(f gift.Features) bool { return f.Health }

// choosingOn tells the pages whether to ask about gifts and allergies at all: with everything off they are told
// nothing, ask nothing and show nothing. A failure to know counts as off.
func (s *server) choosingOn(r *http.Request) bool {
	f, err := s.Gift.Features(r.Context(), nil)
	if err != nil {
		s.Log.Error("read the feature switches", "error", err)
	}
	return f.Any()
}

type giftHandler func(w http.ResponseWriter, r *http.Request, a account.Account, f gift.Features)

// gifted answers 404 while the function is off, before anything else, and then asks for the account.
func (s *server) gifted(on func(gift.Features) bool, next giftHandler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		f, err := s.Gift.Features(r.Context(), nil)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !on(f) {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			return
		}
		// A link or code of a shop reaches nothing of this (decision 0063).
		if a, _, ok := s.accountOf(w, r); ok && !needsPassword(w, r, a) {
			next(w, r, a, f)
		}
	}
}

func needsPassword(w http.ResponseWriter, r *http.Request, a account.Account) bool {
	if a.Via == account.ViaPassword {
		return false
	}
	comum.Problem(w, r, http.StatusConflict, "NEED_PASSWORD",
		"Entre com e-mail e senha para isto. O link do WhatsApp pode ter sido repassado a outra pessoa.")
	return true
}

func (s *server) giftError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, gift.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, gift.ErrInvalid):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Confira o que foi preenchido")
	case errors.Is(err, gift.ErrConsent):
		comum.Problem(w, r, http.StatusConflict, "CONSENT_NEEDED", "Falta a sua autorização para isto")
	case errors.Is(err, gift.ErrNotice):
		comum.Problem(w, r, http.StatusConflict, "NOTICE_CHANGED", "O aviso mudou. Recarregue a página e leia de novo.")
	case errors.Is(err, gift.ErrTooMany):
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY", "Há convites demais em aberto. Cancele um deles.")
	default:
		s.Fail(w, r, err)
	}
}

func (s *server) giftState(w http.ResponseWriter, r *http.Request, a account.Account, f gift.Features) {
	state, err := s.Gift.State(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	// What a function that is off keeps is neither shown nor mentioned.
	state.Consents = slices.DeleteFunc(state.Consents, func(p string) bool { return !f.Allowed(p) })
	if !f.Gifts {
		state = gift.State{Consents: state.Consents, Likes: []string{}, Avoids: []string{}, Invites: []gift.Invite{},
			Given: []gift.Permission{}, Received: []gift.Permission{}, Blocked: []gift.Permission{}}
	}
	out := struct {
		gift.Features
		gift.State
		Notice    string   `json:"notice"`
		Password  bool     `json:"password"`
		Tastes    []string `json:"tastes"`
		Allergens []string `json:"allergens"`
	}{f, state, gift.NoticeVersion, a.Via == account.ViaPassword, []string{}, []string{}}
	if f.Gifts {
		out.Tastes = gift.Tastes
	}
	if f.Health {
		out.Allergens = catalog.Allergens
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) giftConsent(w http.ResponseWriter, r *http.Request, a account.Account, f gift.Features) {
	var in struct {
		Purpose, Notice string
		Granted         bool
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !f.Allowed(in.Purpose) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	}
	var err error
	if in.Granted {
		if needsPassword(w, r, a) {
			return
		}
		err = s.Gift.Grant(r.Context(), a.ID, in.Purpose, in.Notice)
	} else {
		// Taking it back never asks for more than being in.
		err = s.Gift.Revoke(r.Context(), a.ID, in.Purpose)
	}
	if err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) giftLater(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	if err := s.Gift.Later(r.Context(), a.ID); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) giftTastes(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	var in struct{ Likes, Avoids []string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := s.Gift.SetTastes(r.Context(), a.ID, in.Likes, in.Avoids); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func tooMany(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Retry-After", "3600")
	comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde um pouco e tente de novo.")
}

func (s *server) giftInvite(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	var in struct{ Label string }
	if !comum.Decode(w, r, &in) || needsPassword(w, r, a) {
		return
	}
	if !s.byInvite.Allow(a.ID) {
		tooMany(w, r)
		return
	}
	invite, token, err := s.Gift.NewInvite(r.Context(), a.ID, in.Label)
	if err != nil {
		s.giftError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, struct {
		gift.Invite
		Token string `json:"token"`
	}{invite, token})
}

func (s *server) giftEndInvite(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	if err := s.Gift.EndInvite(r.Context(), a.ID, r.PathValue("id")); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) giftRedeem(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	var in struct{ Token string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byRedeem.Allow(a.ID) || !s.byRedeemIP.Allow(comum.ClientIP(r)) {
		tooMany(w, r)
		return
	}
	if err := s.Gift.Redeem(r.Context(), a.ID, in.Token); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) giftEndPermission(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	if err := s.Gift.EndPermission(r.Context(), a.ID, r.PathValue("id")); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Blocking and undoing it ask for the password: a forwarded link must not decide who may choose for someone.
func (s *server) giftBlock(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	if needsPassword(w, r, a) {
		return
	}
	if err := s.Gift.Block(r.Context(), a.ID, r.PathValue("id")); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) giftUnblock(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	if needsPassword(w, r, a) {
		return
	}
	if err := s.Gift.Unblock(r.Context(), a.ID, r.PathValue("id")); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) healthShow(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	if needsPassword(w, r, a) {
		return
	}
	declared, err := s.Gift.Restriction(r.Context(), nil, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, declared)
}

func (s *server) healthSave(w http.ResponseWriter, r *http.Request, a account.Account, _ gift.Features) {
	var in gift.Restriction
	if !comum.Decode(w, r, &in) || needsPassword(w, r, a) {
		return
	}
	if err := s.Gift.SetRestriction(r.Context(), a.ID, in); err != nil {
		s.giftError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// linked says whether the shop session of this browser is of this very account: nobody chooses with one
// person's permissions inside another's link.
func (s *server) linked(r *http.Request, accountID string) (bool, error) {
	var ok bool
	err := s.Links.Records(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		return tx.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM account_shop WHERE account_id = $1 AND link_id = $2)`,
			accountID, c.LinkID).Scan(&ok)
	})
	if errors.Is(err, attendance.ErrUnavailable) {
		return false, nil
	}
	return ok, err
}

// giftChoices is what the builder may offer as "for whom" in the shop that is open.
func (s *server) giftChoices(w http.ResponseWriter, r *http.Request, a account.Account, f gift.Features) {
	out := struct {
		Self   bool              `json:"self"`
		People []gift.Permission `json:"people"`
	}{People: []gift.Permission{}}
	ok, err := s.linked(r, a.ID)
	if err == nil && ok && f.Gifts {
		out.People, err = s.Gift.Received(r.Context(), s.Pool, a.ID)
	}
	if err == nil && ok && f.Health && a.Via == account.ViaPassword {
		var declared gift.Declared
		declared, err = s.Gift.Restriction(r.Context(), nil, a.ID)
		out.Self = !declared.Empty()
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// choosingHeader says for whom the builder is choosing: "me" or the id of a permission. It is a header, never in
// the address, so it stays out of logs, and another site cannot set it.
const choosingHeader = "X-Choosing-For"

type chooser struct {
	value   string
	account account.Account
}

func giftUnavailable(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusConflict, "GIFT_UNAVAILABLE", "Esta personalização não está disponível agora.")
}

// whoChooses reads the header and who is asking, before the shop's transaction. A header that cannot be honoured
// is refused: it is never ignored, which would offer everything as if it had been judged.
func (s *server) whoChooses(w http.ResponseWriter, r *http.Request) (chooser, bool) {
	c := chooser{value: r.Header.Get(choosingHeader)}
	if c.value == "" {
		return c, true
	}
	a, err := s.Accounts.Authenticate(r.Context(), comum.AccountToken(r))
	if errors.Is(err, account.ErrNoSession) {
		giftUnavailable(w, r)
		return c, false
	}
	if err != nil {
		s.Fail(w, r, err)
		return c, false
	}
	if !a.LoggedIn() {
		giftUnavailable(w, r)
		return c, false
	}
	c.account = a
	return c, true
}

func (s *server) choice(r *http.Request, tx pgx.Tx, c attendance.Customer, who chooser) (*gift.Choice, error) {
	if who.value == "" {
		return nil, nil
	}
	var ok bool
	if err := tx.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM account_shop WHERE account_id = $1 AND link_id = $2)`,
		who.account.ID, c.LinkID).Scan(&ok); err != nil {
		return nil, err
	}
	if !ok || c.Preview {
		return nil, gift.ErrUnavailable
	}
	// Choosing for someone is bounded, so it cannot be used to ask the same thing over and over.
	if who.value != gift.Self && !s.byChoosing.Allow(who.account.ID+"|"+who.value) {
		return nil, gift.ErrUnavailable
	}
	return s.Gift.Resolve(r.Context(), tx, who.account.ID, who.value, who.account.Via == account.ViaPassword)
}

// choiceError answers one neutral sentence for whatever does not fit a choice made for someone: which option,
// which field or why would tell something about the person.
func (s *server) choiceError(w http.ResponseWriter, r *http.Request, who chooser, err error, otherwise func(http.ResponseWriter, *http.Request, error)) {
	var refused *pricing.ChoiceError
	switch {
	case errors.Is(err, gift.ErrUnavailable):
		giftUnavailable(w, r)
	case who.value != "" && errors.As(err, &refused):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "GIFT_NO_OPTION",
			"Não conseguimos disponibilizar uma configuração adequada para esta criação. Você pode buscar outra opção ou conversar com a loja.")
	default:
		otherwise(w, r, err)
	}
}
