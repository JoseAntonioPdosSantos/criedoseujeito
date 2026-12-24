package painel

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
)

type shopIdentity struct {
	tenant.Identity
	// Address is where the shop is, to show and copy.
	Address string `json:"address"`
}

func (s *server) writeIdentity(w http.ResponseWriter, i tenant.Identity) {
	comum.WriteJSON(w, http.StatusOK, shopIdentity{i, s.Links.PublicURL() + "/" + i.Slug})
}

func (s *server) getIdentity(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out tenant.Identity
	if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = tenant.ReadIdentity(r.Context(), tx)
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	s.writeIdentity(w, out)
}

// putIdentity changes the shop's name and address, under the rule of decision 0044.
func (s *server) putIdentity(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Name string `json:"name"`
		Slug string `json:"slug"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	var out tenant.Identity
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if out, err = tenant.Rename(r.Context(), tx, in.Name, in.Slug); err != nil {
			return err
		}
		_, err = tx.Exec(r.Context(), `INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'SHOP_RENAMED', $2)`, p.UserID, comum.Info(r).ID)
		return err
	})
	var field *tenant.FieldError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
	case err != nil:
		s.Fail(w, r, err)
	default:
		s.writeIdentity(w, out)
	}
}
