package admin

import (
	"encoding/json"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/shoplife"
	"criedoseujeito/api/internal/themes"
)

// The terms on which owners delete their shops (decision 0047).

func (s *server) adminDeletionPolicy(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	policy, err := shoplife.ReadPolicy(r.Context(), s.Pool)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, policy)
}

// adminSaveDeletionPolicy changes them for the deletions asked from now on.
func (s *server) adminSaveDeletionPolicy(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in shoplife.Policy
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.GraceDays < 1 || in.GraceDays > 365 {
		s.FieldProblem(w, r, "graceDays", "O prazo para desistir vai de 1 a 365 dias.")
		return
	}
	if in.PendingDays < 1 || in.PendingDays > 365 {
		s.FieldProblem(w, r, "pendingDays", "O prazo para resolver encomendas vai de 1 a 365 dias.")
		return
	}
	detail, _ := json.Marshal(in)
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		if err := shoplife.SavePolicy(r.Context(), tx, in); err != nil {
			return err
		}
		return themes.Audit(r.Context(), tx, a.UserID, "SHOP_DELETION_POLICY", "shop-deletion", comum.Info(r).ID, string(detail))
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, in)
}
