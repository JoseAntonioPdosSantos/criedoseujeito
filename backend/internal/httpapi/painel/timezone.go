package painel

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
)

func (s *server) staffTimezone(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	s.SaveTimezone(w, r, "app_user", p.UserID)
}

// putShopTimezone chooses the shop's clock, the one its agenda is written in.
func (s *server) putShopTimezone(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Timezone string `json:"timezone"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := s.shopTx(r, p, "SHOP_TIMEZONE_UPDATED", func(tx pgx.Tx) error {
		return tenant.SetTimezone(r.Context(), tx, in.Timezone)
	})
	var field *tenant.FieldError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
	case err != nil:
		s.Fail(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusOK, in)
	}
}
