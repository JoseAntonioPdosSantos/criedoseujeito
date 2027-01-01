// The platform's own WhatsApp (decision 0060): paired by an administrator, apart from every shop, with no menu.
// Every action is audited; the numbers and messages of people never pass through here.
package admin

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/whatsapp"
)

func (s *server) platformAudit(r *http.Request, a identity.Admin, action, subject string) error {
	return db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		_, err := tx.Exec(r.Context(), `INSERT INTO platform_audit_log (admin_id, action, subject, request_id) VALUES ($1, $2, $3, $4)`,
			a.UserID, action, subject, comum.Info(r).ID)
		return err
	})
}

// platformWhatsApp is the connection, or null. The QR code comes in it while pairing, so only an ADMIN reads it.
func (s *server) platformWhatsApp(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	list, err := s.WhatsApp.List(r.Context(), whatsapp.PlatformID)
	if err != nil {
		comum.Problem(w, r, http.StatusServiceUnavailable, "WORKER_UNAVAILABLE", "O serviço do WhatsApp não respondeu. Tente de novo.")
		return
	}
	var out struct {
		Connection *whatsapp.Connection `json:"connection"`
	}
	if len(list) > 0 {
		out.Connection = &list[0]
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) platformWhatsAppPair(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	// Written before the act: a pairing is never made without its record.
	if err := s.platformAudit(r, a, "PLATFORM_WHATSAPP_PAIR", ""); err != nil {
		s.Fail(w, r, err)
		return
	}
	c, err := s.WhatsApp.Pair(r.Context(), whatsapp.PlatformID, "Plataforma")
	switch {
	case err == whatsapp.ErrTooManyConnections:
		comum.Problem(w, r, http.StatusConflict, "ALREADY_CONNECTED", "Já existe uma conexão. Desconecte antes de parear outra.")
	case err != nil:
		s.Log.Warn("platform whatsapp not paired", "requestId", comum.Info(r).ID, "error", err)
		comum.Problem(w, r, http.StatusServiceUnavailable, "WORKER_UNAVAILABLE", "Não foi possível começar o pareamento. Tente de novo.")
	default:
		comum.WriteJSON(w, http.StatusCreated, map[string]any{"connection": c})
	}
}

func (s *server) platformWhatsAppRemove(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	list, err := s.WhatsApp.List(r.Context(), whatsapp.PlatformID)
	if err != nil {
		comum.Problem(w, r, http.StatusServiceUnavailable, "WORKER_UNAVAILABLE", "O serviço do WhatsApp não respondeu. Tente de novo.")
		return
	}
	for _, c := range list {
		if err := s.platformAudit(r, a, "PLATFORM_WHATSAPP_REMOVE", c.ID); err != nil {
			s.Fail(w, r, err)
			return
		}
		if err := s.WhatsApp.Logout(r.Context(), whatsapp.PlatformID, c.ID); err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	w.WriteHeader(http.StatusNoContent)
}
