package painel

// The approval of a change an assistant prepared (decision 0067): the person of the consent sees before and after
// and answers with the password. Also the one way of answering an order, used by the panel and by an approved change.

import (
	"context"
	"errors"
	"net/http"
	"net/url"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/mcpauth"
	"criedoseujeito/api/internal/mcpbusiness"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/protect"
)

// decideOrderTx is the shop's answer to an order, in its transaction: a present is judged again before it is
// accepted, and what a confirmed order cost is kept with it.
func (s *server) decideOrderTx(ctx context.Context, tx pgx.Tx, id, userID string, d ordering.Decision, giftChecked bool) (ordering.Order, error) {
	protected, err := protect.Is(ctx, tx, id)
	if err != nil {
		return ordering.Order{}, err
	}
	if protected {
		// The customer may be somebody giving a present: a note could tell them why (decision 0069).
		d.Note = ""
		if d.Action == "confirm" {
			if err := s.Protect.Gate(ctx, tx, id); err != nil {
				return ordering.Order{}, err
			}
		}
	}
	if d.Action == "confirm" {
		before, err := ordering.Get(ctx, tx, id, time.Now())
		if err != nil {
			return before, err
		}
		if err := s.Gift.Accept(ctx, tx, before.ID, userID, before.Snapshot.Lines, giftChecked); err != nil {
			return before, err
		}
	}
	o, err := ordering.Decide(ctx, tx, id, userID, d, time.Now())
	if err == nil && o.Status == ordering.Confirmed && d.Action == "confirm" {
		err = recordOrderCost(ctx, tx, o)
	}
	return o, err
}

// answerOrder is that answer for a change from an assistant: a present is never taken as checked.
func (s *server) answerOrder(ctx context.Context, tx pgx.Tx, id, userID string, d ordering.Decision) (ordering.Order, error) {
	// A protected order is answered only in the panel.
	if protected, err := protect.Is(ctx, tx, id); err != nil || protected {
		if err == nil {
			err = protect.ErrHeld
		}
		return ordering.Order{}, err
	}
	return s.decideOrderTx(ctx, tx, id, userID, d, false)
}

// actionOf finds, for a signed in person, the change and the shop of the address.
func (a *assistants) actionOf(w http.ResponseWriter, r *http.Request, p identity.Person) (action mcpbusiness.Action, shop string, ok bool) {
	shop = r.URL.Query().Get("loja")
	missing := func() {
		a.message(w, r, http.StatusNotFound, "Mudança não encontrada", "Ela não existe, venceu junto com a conexão ou é de outra pessoa.")
	}
	shops, err := mcpauth.Shops(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return action, shop, false
	}
	i := slices.IndexFunc(shops, func(s mcpauth.Shop) bool { return s.ID == shop })
	if i < 0 {
		missing()
		return action, shop, false
	}
	comum.Info(r).TenantID = shop
	err = db.ReadTenant(r.Context(), a.Pool, shop, func(tx pgx.Tx) (err error) {
		action, err = mcpbusiness.FindAction(r.Context(), tx, r.PathValue("id"), p.UserID)
		return err
	})
	// A role that no longer reaches the change cannot approve it.
	if errors.Is(err, mcpbusiness.ErrNoAction) || err == nil && len(mcpauth.Allowed(shops[i].Role, []string{action.Scope})) == 0 {
		missing()
		return action, shop, false
	}
	if err != nil {
		a.Fail(w, r, err)
		return action, shop, false
	}
	if action.Status == "PENDING" && !action.ExpiresAt.After(time.Now()) {
		a.message(w, r, http.StatusGone, "Mudança vencida", "Nada foi alterado. Peça ao assistente para preparar de novo.")
		return action, shop, false
	}
	return action, shop, true
}

func actionPath(r *http.Request) string {
	return "/oauth/acoes/" + url.PathEscape(r.PathValue("id")) + "?" + url.Values{"loja": {r.URL.Query().Get("loja")}}.Encode()
}

func (a *assistants) showAction(w http.ResponseWriter, r *http.Request, status int, p identity.Person, problem string) {
	action, _, ok := a.actionOf(w, r, p)
	if ok {
		a.page(w, r, status, pageData{View: "action", Title: "Aprovar mudança", Action: &action, Here: actionPath(r), Problem: problem})
	}
}

func (a *assistants) action(w http.ResponseWriter, r *http.Request) {
	p, signed, ok := a.person(w, r)
	switch {
	case !ok:
	case !signed:
		a.page(w, r, http.StatusOK, pageData{View: "login", Title: "Entre para aprovar", Here: actionPath(r)})
	default:
		a.showAction(w, r, http.StatusOK, p, "")
	}
}

func (a *assistants) decideAction(w http.ResponseWriter, r *http.Request) {
	if !form(w, r) {
		a.message(w, r, http.StatusBadRequest, "Pedido inválido", "Volte e tente de novo.")
		return
	}
	if r.PostForm.Get("step") == "login" {
		problem, ok := a.signIn(w, r)
		switch {
		case !ok:
		case problem != "":
			a.page(w, r, http.StatusUnauthorized, pageData{View: "login", Title: "Entre para aprovar", Here: actionPath(r), Problem: problem})
		default:
			http.Redirect(w, r, actionPath(r), http.StatusSeeOther)
		}
		return
	}
	p, signed, ok := a.person(w, r)
	if !ok {
		return
	}
	if !signed {
		http.Redirect(w, r, actionPath(r), http.StatusSeeOther)
		return
	}
	action, shop, ok := a.actionOf(w, r, p)
	if !ok {
		return
	}
	approve := r.PostForm.Get("decision") == "allow"
	if approve {
		// The password again, as for the consent.
		key, allowed := a.attempt(r, p.Email)
		if !allowed {
			a.showAction(w, r, http.StatusTooManyRequests, p, tooMany)
			return
		}
		right, err := a.Identity.CheckPasswordOf(r.Context(), p.UserID, r.PostForm.Get("password"))
		if err != nil {
			a.Fail(w, r, err)
			return
		}
		if !right {
			a.showAction(w, r, http.StatusUnauthorized, p, "Senha incorreta.")
			return
		}
		a.ByLogin.Reset(key)
	}
	err := db.WithTenant(r.Context(), a.Pool, shop, func(tx pgx.Tx) error {
		return mcpbusiness.DecideAction(r.Context(), tx, action.ID, p.UserID, approve, time.Now())
	})
	if err != nil && !errors.Is(err, mcpbusiness.ErrNoAction) {
		a.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, actionPath(r), http.StatusSeeOther)
}
