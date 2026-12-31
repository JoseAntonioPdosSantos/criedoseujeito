package painel

import (
	"criedoseujeito/api/internal/plans"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/whatsapp"
)

// shopTx runs fn in the shop of the session, recording action when given.
func (s *server) shopTx(r *http.Request, p identity.Principal, action string, fn func(pgx.Tx) error) error {
	return db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		if err := fn(tx); err != nil {
			return err
		}
		if action == "" {
			return nil
		}
		_, err := tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3)`, p.UserID, action, comum.Info(r).ID)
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
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) putMenu(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in menuBody
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.Menu.Triggers == nil {
		in.Menu.Triggers = []string{}
	}
	if err := in.Menu.Validate(); err != nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Menu inválido",
			map[string]string{"field": "menu", "message": err.Error()})
		return
	}
	err := s.shopTx(r, p, "MENU_UPDATED", func(tx pgx.Tx) error {
		return chat.SaveConfig(r.Context(), tx, in.Enabled, in.Menu)
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, in)
}

func (s *server) whatsappUnreachable(w http.ResponseWriter, r *http.Request, err error) {
	s.Log.Warn("whatsapp", "requestId", comum.Info(r).ID, "error", err)
	comum.Problem(w, r, http.StatusBadGateway, "UNAVAILABLE", "Não foi possível falar com o WhatsApp. Tente de novo em instantes.")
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
		s.Fail(w, r, err)
		return
	}
	connections, err := s.WhatsApp.List(r.Context(), p.TenantID)
	if err != nil {
		s.whatsappUnreachable(w, r, err)
		return
	}
	items := []connectionView{}
	for _, c := range connections {
		v := connectionView{Connection: c}
		if id, ok := flowOf[c.ID]; ok {
			v.FlowID, v.FlowName = &id, names[id]
		}
		items = append(items, v)
	}
	limit := whatsapp.MaxConnections
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if m := cur.Limits.MaxWhatsApp; m != nil && *m < limit {
		limit = *m
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"items": items, "max": limit})
}

// whatsappPair adds a connection; the QR code to scan is in the one it returns.
func (s *server) whatsappPair(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Label string `json:"label"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if len([]rune(strings.TrimSpace(in.Label))) > 40 {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "O nome da conexão tem até 40 letras")
		return
	}
	// Counting and linking happen under one lock of the shop, so that two requests at once cannot both take the last
	// place of the plan, whichever server answers them.
	var c whatsapp.Connection
	var allowed *int
	full := errors.New("plan limit")
	err := s.shopTx(r, p, "WHATSAPP_PAIR", func(tx pgx.Tx) error {
		if _, err := tx.Exec(r.Context(), `SELECT pg_advisory_xact_lock(hashtext('whatsapp' || $1))`, p.TenantID); err != nil {
			return err
		}
		cur, err := plans.Of(r.Context(), tx, p.TenantID)
		if err != nil {
			return err
		}
		if allowed = cur.Limits.MaxWhatsApp; allowed != nil {
			list, err := s.WhatsApp.List(r.Context(), p.TenantID)
			if err != nil {
				return err
			}
			if plans.Full(allowed, len(list)) {
				return full
			}
		}
		c, err = s.WhatsApp.Pair(r.Context(), p.TenantID, in.Label)
		return err
	})
	var database *pgconn.PgError
	switch {
	case errors.Is(err, full):
		comum.Problem(w, r, http.StatusConflict, "PLAN_LIMIT", fmt.Sprintf("O seu plano permite %d conexão(ões) de WhatsApp. Para conectar outra, fale com a plataforma.", *allowed))
	case errors.Is(err, whatsapp.ErrTooManyConnections):
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY_CONNECTIONS", fmt.Sprintf("Cada loja pode ter até %d conexões de WhatsApp", whatsapp.MaxConnections))
	case errors.As(err, &database):
		s.Fail(w, r, err)
	case err != nil:
		s.whatsappUnreachable(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusCreated, c)
	}
}

func (s *server) whatsappRename(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Label string `json:"label"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if len([]rune(strings.TrimSpace(in.Label))) > 40 {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "O nome da conexão tem até 40 letras")
		return
	}
	c, err := s.WhatsApp.Rename(r.Context(), p.TenantID, r.PathValue("id"), in.Label)
	if errors.Is(err, whatsapp.ErrUnknownConnection) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Conexão não encontrada")
		return
	}
	if errors.Is(err, whatsapp.ErrNotConnected) {
		s.whatsappUnreachable(w, r, err)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if err := s.shopTx(r, p, "WHATSAPP_RENAME", func(pgx.Tx) error { return nil }); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, c)
}

func (s *server) whatsappLogout(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.WhatsApp.Logout(r.Context(), p.TenantID, r.PathValue("id"))
	if errors.Is(err, whatsapp.ErrUnknownConnection) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Conexão não encontrada")
		return
	}
	if errors.Is(err, whatsapp.ErrNotConnected) {
		s.whatsappUnreachable(w, r, err)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if err := s.shopTx(r, p, "WHATSAPP_LOGOUT", func(pgx.Tx) error { return nil }); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) listLinks(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var items []attendance.Link
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		items, err = s.Links.List(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"items": items})
}

// createLink is the fallback for when the bot is off: the shop types the
// number and sends the link by hand.
func (s *server) createLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Phone string `json:"phone"`
		Name  string `json:"name"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	number, err := tenant.NormalizeWhatsapp(in.Phone)
	if err != nil || number == "" {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Informe o WhatsApp do cliente com DDD")
		return
	}
	var link string
	err = s.shopTx(r, p, "LINK_CREATED", func(tx pgx.Tx) (err error) {
		link, err = s.Links.Ensure(r.Context(), tx, p.TenantID, number, in.Name, false)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{
		"url":         link,
		"whatsappUrl": "https://wa.me/" + strings.TrimPrefix(number, "+") + "?text=" + url.QueryEscape("Monte seu bolo por aqui: "+link),
	})
}

func (s *server) revokeLink(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "LINK_REVOKED", func(tx pgx.Tx) error {
		return s.Links.Revoke(r.Context(), tx, r.PathValue("id"))
	})
	if errors.Is(err, attendance.ErrUnavailable) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Link não encontrado")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
