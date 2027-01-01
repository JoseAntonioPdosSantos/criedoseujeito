package painel

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/tenant"
)

// The owner's own company data (decision 0029). Only the owner reads or changes it: the
// document and the address are not for the attendants.

func (s *server) getCompany(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out tenant.Company
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = tenant.GetCompany(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) putCompany(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in, out tenant.Company
	if !comum.Decode(w, r, &in) {
		return
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		before, err := tenant.GetCompany(r.Context(), tx)
		if err != nil {
			return err
		}
		if out, err = tenant.SaveCompany(r.Context(), tx, in); err != nil {
			return err
		}
		// Where the search between shops looks for this shop follows the city (decision 0067).
		if err := discover.Reindex(r.Context(), tx); err != nil {
			return err
		}
		if before.ContactEmail != out.ContactEmail || before.ContactPhone != out.ContactPhone {
			if err := safety.Emit(r.Context(), tx, p.TenantID, comum.Info(r).ID, safety.ContactChanged, "panel", nil); err != nil {
				return err
			}
		}
		_, err = tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'COMPANY_UPDATED', $2)`, p.UserID, comum.Info(r).ID)
		return err
	})
	var field *tenant.FieldError
	if errors.As(err, &field) {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos",
			map[string]string{"field": field.Field, "message": field.Message})
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
