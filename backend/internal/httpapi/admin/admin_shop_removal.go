package admin

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/shoplife"
)

// Removing a shop (decision 0049). The content is erased by the worker, as when the owner deletes (0047): the API
// only records that the platform asked.

type removalView struct {
	shoplife.State
	Suspended bool `json:"suspended"`
}

// removal runs fn over the shop named in the path, in its own transaction.
func (s *server) removal(w http.ResponseWriter, r *http.Request, fn func(pgx.Tx, *removalView) error) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var out removalView
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		var status string
		if err := tx.QueryRow(r.Context(), `SELECT status FROM tenant WHERE id = $1::uuid`, id).Scan(&status); err != nil {
			return err
		}
		out.Suspended = status == "SUSPENSA"
		return fn(tx, &out)
	})
	var field removalField
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.name, field.message)
	case errors.Is(err, pgx.ErrNoRows):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
	case errors.Is(err, shoplife.ErrGone):
		comum.Problem(w, r, http.StatusGone, "SHOP_ERASED", "Esta loja já foi removida.")
	case errors.Is(err, shoplife.ErrNotAsked):
		comum.Problem(w, r, http.StatusConflict, "NOT_ASKED", "Não há remoção pedida pela plataforma para cancelar.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

type removalField struct{ name, message string }

func (f removalField) Error() string { return f.message }

// recordRemoval writes who did it: in the shop's audit and, with the reason, in the platform's.
func recordRemoval(r *http.Request, tx pgx.Tx, a identity.Admin, action, reason string, detail map[string]any) error {
	id := r.PathValue("id")
	if _, err := tx.Exec(r.Context(), `INSERT INTO audit_log (tenant_id, actor_id, action, request_id) VALUES ($1, $2, $3, $4)`,
		id, a.UserID, action, comum.Info(r).ID); err != nil {
		return err
	}
	return db.AsPlatform(r.Context(), tx, func() error {
		return safety.Record(r.Context(), tx, a.UserID, id, action, "shop", reason, comum.Info(r).ID, detail)
	})
}

func (s *server) adminRemovalState(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	s.removal(w, r, func(tx pgx.Tx, out *removalView) (err error) {
		out.State, err = shoplife.Read(r.Context(), tx, time.Now())
		return err
	})
}

// adminRemoveShop asks for more than the other actions: the reason, the shop's name typed and the password again;
// erasing at once also asks that the shop be suspended before and that the loss be accepted.
func (s *server) adminRemoveShop(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		When     string `json:"when"`
		Reason   string `json:"reason"`
		Name     string `json:"name"`
		Password string `json:"password"`
		Accept   bool   `json:"acceptLoss"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	reason := strings.TrimSpace(in.Reason)
	switch {
	case in.When != "grace" && in.When != "now":
		s.FieldProblem(w, r, "when", "Escolha quando remover.")
		return
	case len([]rune(reason)) < 5 || len([]rune(reason)) > 300:
		s.FieldProblem(w, r, "reason", "Escreva o motivo, com 5 a 300 letras.")
		return
	case in.When == "now" && !in.Accept:
		s.FieldProblem(w, r, "acceptLoss", "Confirme que a remoção imediata não pode ser desfeita.")
		return
	}
	key := "again|" + a.UserID
	if !s.ByLogin.Allow(key) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	ok, err := s.Identity.CheckPasswordOf(r.Context(), a.UserID, in.Password)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if !ok {
		s.FieldProblem(w, r, "password", "A senha não confere.")
		return
	}
	s.ByLogin.Reset(key)
	s.removal(w, r, func(tx pgx.Tx, out *removalView) (err error) {
		now := time.Now()
		current, err := shoplife.Read(r.Context(), tx, now)
		if err != nil {
			return err
		}
		if strings.TrimSpace(in.Name) != current.Name {
			return removalField{"name", "Escreva o nome da loja exatamente como ele aparece."}
		}
		if in.When == "now" && !out.Suspended {
			return removalField{"when", "Suspenda a empresa antes de remover de imediato."}
		}
		if out.State, err = shoplife.Remove(r.Context(), tx, in.When == "now", now); err != nil {
			return err
		}
		action := "SHOP_REMOVAL_SCHEDULED"
		if in.When == "now" {
			action = "SHOP_REMOVAL_NOW"
		}
		return recordRemoval(r, tx, a, action, reason, map[string]any{"name": current.Name, "pendingOrders": current.PendingOrders})
	})
}

func (s *server) adminCancelRemoval(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.removal(w, r, func(tx pgx.Tx, out *removalView) (err error) {
		if out.State, err = shoplife.GiveUp(r.Context(), tx, time.Now()); err != nil {
			return err
		}
		return recordRemoval(r, tx, a, "SHOP_REMOVAL_CANCELLED", "", nil)
	})
}
