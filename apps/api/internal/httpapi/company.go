package httpapi

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
)

// The owner's own company data (decision 0029). Only the owner reads or changes it: the
// document and the address are not for the attendants.

func (s *server) getCompany(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out tenant.Company
	err := db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = tenant.GetCompany(r.Context(), tx)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) putCompany(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in, out tenant.Company
	if !decode(w, r, &in) {
		return
	}
	err := db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if out, err = tenant.SaveCompany(r.Context(), tx, in); err != nil {
			return err
		}
		_, err = tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'COMPANY_UPDATED', $2)`, p.UserID, info(r).id)
		return err
	})
	var field *tenant.FieldError
	if errors.As(err, &field) {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos",
			map[string]string{"field": field.Field, "message": field.Message})
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}
