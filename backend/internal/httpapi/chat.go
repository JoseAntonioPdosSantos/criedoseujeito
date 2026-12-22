package httpapi

import (
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/whatsapp"
)

const customerCookie = "__Host-mc_customer"

// shopTx runs fn in the shop of the session, recording action when given.
func (s *server) shopTx(r *http.Request, p identity.Principal, action string, fn func(pgx.Tx) error) error {
	return db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) error {
		if err := fn(tx); err != nil {
			return err
		}
		if action == "" {
			return nil
		}
		_, err := tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3)`, p.UserID, action, info(r).id)
		return err
	})
}

type menuBody struct {
	Enabled bool      `json:"enabled"`
	Menu    chat.Menu `json:"menu"`
}

func (s *server) getMenu(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out menuBody
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		out.Enabled, out.Menu, err = chat.Config(r.Context(), tx)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) putMenu(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in menuBody
	if !decode(w, r, &in) {
		return
	}
	if in.Menu.Triggers == nil {
		in.Menu.Triggers = []string{}
	}
	if err := in.Menu.Validate(); err != nil {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Menu inválido",
			map[string]string{"field": "menu", "message": err.Error()})
		return
	}
	err := s.shopTx(r, p, "MENU_UPDATED", func(tx pgx.Tx) error {
		return chat.SaveConfig(r.Context(), tx, in.Enabled, in.Menu)
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, in)
}

// whatsappList is the shop's WhatsApp connections: none, one or several, each with the flow it uses (null: the
// shop's default flow). A connection still pairing has no flow yet.
func (s *server) whatsappList(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var flowOf, names map[string]string
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		flowOf, names, err = chat.FlowNames(r.Context(), tx)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	items := []connectionView{}
	for _, c := range s.whatsapp.List(p.TenantID) {
		v := connectionView{Connection: c}
		if id, ok := flowOf[c.ID]; ok {
			v.FlowID, v.FlowName = &id, names[id]
		}
		items = append(items, v)
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "max": whatsapp.MaxConnections})
}

// whatsappPair adds a connection; the QR code to scan is in the one it returns.
func (s *server) whatsappPair(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Label string `json:"label"`
	}
	if !decode(w, r, &in) {
		return
	}
	if len([]rune(strings.TrimSpace(in.Label))) > 40 {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "O nome da conexão tem até 40 letras")
		return
	}
	if err := s.shopTx(r, p, "WHATSAPP_PAIR", func(pgx.Tx) error { return nil }); err != nil {
		s.fail(w, r, err)
		return
	}
	c, err := s.whatsapp.Pair(p.TenantID, in.Label)
	switch {
	case errors.Is(err, whatsapp.ErrTooManyConnections):
		problem(w, r, http.StatusConflict, "TOO_MANY_CONNECTIONS", fmt.Sprintf("Cada loja pode ter até %d conexões de WhatsApp", whatsapp.MaxConnections))
	case err != nil:
		s.log.Warn("pair", "requestId", info(r).id, "error", err)
		problem(w, r, http.StatusBadGateway, "UNAVAILABLE", "Não foi possível falar com o WhatsApp")
	default:
		writeJSON(w, http.StatusCreated, c)
	}
}

func (s *server) whatsappRename(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Label string `json:"label"`
	}
	if !decode(w, r, &in) {
		return
	}
	if len([]rune(strings.TrimSpace(in.Label))) > 40 {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "O nome da conexão tem até 40 letras")
		return
	}
	c, err := s.whatsapp.Rename(r.Context(), p.TenantID, r.PathValue("id"), in.Label)
	if errors.Is(err, whatsapp.ErrUnknownConnection) {
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Conexão não encontrada")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	if err := s.shopTx(r, p, "WHATSAPP_RENAME", func(pgx.Tx) error { return nil }); err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, c)
}

func (s *server) whatsappLogout(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.whatsapp.Logout(r.Context(), p.TenantID, r.PathValue("id"))
	if errors.Is(err, whatsapp.ErrUnknownConnection) {
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Conexão não encontrada")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	if err := s.shopTx(r, p, "WHATSAPP_LOGOUT", func(pgx.Tx) error { return nil }); err != nil {
		s.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) listLinks(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var items []attendance.Link
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		items, err = s.links.List(r.Context(), tx)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items})
}

// createLink is the fallback for when the bot is off: the shop types the
// number and sends the link by hand.
func (s *server) createLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Phone string `json:"phone"`
		Name  string `json:"name"`
	}
	if !decode(w, r, &in) {
		return
	}
	number, err := tenant.NormalizeWhatsapp(in.Phone)
	if err != nil || number == "" {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Informe o WhatsApp do cliente com DDD")
		return
	}
	var link string
	err = s.shopTx(r, p, "LINK_CREATED", func(tx pgx.Tx) (err error) {
		link, err = s.links.Ensure(r.Context(), tx, p.TenantID, number, in.Name, false)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{
		"url":         link,
		"whatsappUrl": "https://wa.me/" + strings.TrimPrefix(number, "+") + "?text=" + url.QueryEscape("Monte seu bolo por aqui: "+link),
	})
}

func (s *server) revokeLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "LINK_REVOKED", func(tx pgx.Tx) error {
		return s.links.Revoke(r.Context(), tx, r.PathValue("id"))
	})
	if errors.Is(err, attendance.ErrUnavailable) {
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Link não encontrado")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// openLink exchanges the token of a customer's link for a session.
func (s *server) openLink(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Token string `json:"token"`
	}
	if !decode(w, r, &in) {
		return
	}
	if !s.byLink.Allow(clientIP(r)) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	session, customer, err := s.links.Open(r.Context(), in.Token)
	if err != nil {
		s.linkError(w, r, err)
		return
	}
	// A link the system sent is also the way into the customer's own account.
	s.startCustomerSession(w, r, session, customer)
	writeJSON(w, http.StatusOK, customer)
}

func customerToken(r *http.Request) string {
	c, err := r.Cookie(customerCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func (s *server) customerMe(w http.ResponseWriter, r *http.Request) {
	customer, err := s.links.Session(r.Context(), customerToken(r))
	if err != nil {
		s.linkError(w, r, err)
		return
	}
	// Timezone is the one the person chose in their account; without it the app uses the device's.
	var zone string
	if customer.AccountID != "" && customer.Verified {
		if err := s.pool.QueryRow(r.Context(), `SELECT timezone FROM customer_account WHERE id = $1`, customer.AccountID).Scan(&zone); err != nil {
			s.fail(w, r, err)
			return
		}
	}
	writeJSON(w, http.StatusOK, struct {
		attendance.Customer
		Timezone string `json:"timezone,omitempty"`
	}{customer, zone})
}

func (s *server) linkError(w http.ResponseWriter, r *http.Request, err error) {
	if errors.Is(err, attendance.ErrUnavailable) {
		problem(w, r, http.StatusNotFound, "LINK_UNAVAILABLE", "Este link não está mais ativo")
		return
	}
	s.fail(w, r, err)
}
