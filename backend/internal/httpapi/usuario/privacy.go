package usuario

import (
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/events"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/personal"
	"criedoseujeito/api/internal/rfq"
)

// The rights of the person over what the account keeps (readiness round, E-V2-08): seeing it, taking a copy and
// withdrawing consents. None of it depends on the functions being switched on, and none of it widens what a
// containment switch closed. All of it asks for a session opened with the password: a link can be forwarded.
// Deleting the account is where it already was. Until the e-mail is confirmed a copy leaves out other shops.

const ordersPerShop = 500

func (s *server) rightsOf(w http.ResponseWriter, r *http.Request) (account.Account, bool) {
	a, _, ok := s.accountOf(w, r)
	if !ok || needsPassword(w, r, a) {
		return a, false
	}
	w.Header().Set("Cache-Control", "no-store")
	return a, true
}

func (s *server) privacyShow(w http.ResponseWriter, r *http.Request) {
	a, ok := s.rightsOf(w, r)
	if !ok {
		return
	}
	h, err := s.Gift.Holdings(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	// What is kept is said by category; the values come in the copy.
	comum.WriteJSON(w, http.StatusOK, map[string]any{
		"consents": h.Consents, "health": h.Health.Told, "tastes": len(h.State.Likes)+len(h.State.Avoids) > 0,
		"invites": len(h.State.Invites), "given": len(h.State.Given), "received": len(h.State.Received), "blocked": len(h.State.Blocked),
	})
}

type exportOrder struct {
	orderSummary
	Name        string `json:"contactName"`
	Phone       string `json:"contactPhone"`
	Address     string `json:"address"`
	CakeMessage string `json:"cakeMessage"`
	Notes       string `json:"notes"`
}

func (s *server) privacyExport(w http.ResponseWriter, r *http.Request) {
	a, ok := s.rightsOf(w, r)
	if !ok {
		return
	}
	var in struct {
		Password string `json:"password"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byExport.Allow(a.ID) {
		tooMany(w, r)
		return
	}
	err := s.Accounts.CheckPassword(r.Context(), a, in.Password)
	s.Record(r, a.ID, "privacy.export", err == nil)
	if errors.Is(err, account.ErrNeedCurrent) {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "WRONG_PASSWORD", "A senha não confere.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	h, err := s.Gift.Holdings(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	bonds, err := s.Accounts.Bonds(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	space, err := personal.Read(r.Context(), s.Pool, a.ID, time.Now())
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	marketing, err := growth.Choices(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	quoted, err := rfq.List(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	parties, err := events.List(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	token := comum.AccountToken(r)
	sessions, err := s.Accounts.Sessions(r.Context(), a.ID, token)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	shops, orders, partial := []orderShop{}, []exportOrder{}, false
	now := time.Now()
	for _, b := range bonds {
		// A shop the session may not see now (containment) is left out, and that is said.
		if !a.Sees(b.TenantID) {
			partial = true
			continue
		}
		shops = append(shops, orderShop{b.Slug, b.Name, b.Available})
		err := db.WithTenant(r.Context(), s.Pool, b.TenantID, func(tx pgx.Tx) error {
			list, err := ordering.HistoryOfLink(r.Context(), tx, b.LinkID, "", time.Date(9999, 1, 1, 0, 0, 0, 0, time.UTC), "", ordersPerShop+1, now)
			if len(list) > ordersPerShop {
				list, partial = list[:ordersPerShop], true
			}
			for _, o := range list {
				c := o.Contact
				orders = append(orders, exportOrder{summaryOf(b, o), c.Name, c.Phone, c.Address, c.CakeMessage, c.Notes})
			}
			return err
		})
		if err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	slices.SortFunc(orders, func(x, y exportOrder) int { return y.CreatedAt.Compare(x.CreatedAt) })
	w.Header().Set("Content-Disposition", `attachment; filename="meus-dados.json"`)
	comum.WriteJSON(w, http.StatusOK, struct {
		GeneratedAt time.Time         `json:"generatedAt"`
		Account     account.Account   `json:"account"`
		Phone       string            `json:"fullPhone"`
		Shops       []orderShop       `json:"shops"`
		Orders      []exportOrder     `json:"orders"`
		Sessions    []account.Session `json:"sessions"`
		gift.Holdings
		Personal  personal.State      `json:"personal"`
		Marketing []growth.ShopChoice `json:"marketing"`
		Quotes    []rfq.Mine          `json:"quoteRequests"`
		Parties   []events.Plan       `json:"partyPlans"`
		// Partial says something was left out of this copy.
		Partial bool     `json:"partial"`
		Missing []string `json:"notIncluded"`
	}{now.UTC(), a, a.Phone, shops, orders, sessions, h, space, marketing, quoted, parties, partial, []string{
		"a foto (baixe em Perfil)", "avaliações e reclamações feitas em uma loja", "o estado da conversa do WhatsApp",
		"registros técnicos de segurança", "cópias de segurança"}})
}

func (s *server) privacyRevoke(w http.ResponseWriter, r *http.Request) {
	a, ok := s.rightsOf(w, r)
	if !ok {
		return
	}
	purpose := r.PathValue("purpose")
	if purpose == personal.Keep || purpose == personal.Reminders {
		// Withdrawing works whatever is switched on.
		s.done(w, r, personal.Consent(r.Context(), s.Pool, a.ID, purpose, "", false), s.personalError)
		return
	}
	if !slices.Contains(gift.Purposes, purpose) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	}
	if err := s.Gift.Revoke(r.Context(), a.ID, purpose); err != nil {
		s.giftError(w, r, err)
		return
	}
	s.Record(r, a.ID, "privacy.revoke", true)
	w.WriteHeader(http.StatusNoContent)
}
