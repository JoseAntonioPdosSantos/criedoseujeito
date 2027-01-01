package painel

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/guide"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/shoplife"
)

type lifecycleView struct {
	shoplife.State
	Owner bool `json:"owner"`
	Guide bool `json:"guide,omitempty"`
}

func (s *server) getLifecycle(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := lifecycleView{Owner: p.Role == identity.RoleOwner}
	// The menu of the panel reads this to show the guide's entry (decision 0059). A failure to know is "off".
	if on, err := guide.On(r.Context(), s.Pool); err != nil {
		s.Log.Error("read the guide switch", "error", err)
	} else {
		out.Guide = on
	}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		out.State, err = shoplife.Read(r.Context(), tx, time.Now())
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

var lifecycleAudit = map[string]string{
	shoplife.Freeze: "SHOP_FROZEN", shoplife.TurnOff: "SHOP_DEACTIVATED", shoplife.Resume: "SHOP_RESUMED",
	shoplife.Delete: "SHOP_DELETION_REQUESTED", shoplife.Keep: "SHOP_DELETION_CANCELLED",
}

// postLifecycle does what the owner asked. Deleting asks for the password again and for the shop's name typed; with
// orders open the owner says whether to wait for them or to delete anyway, taking the risk.
func (s *server) postLifecycle(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Action   string `json:"action"`
		Password string `json:"password"`
		Name     string `json:"name"`
		Orders   string `json:"orders"`
		Risk     bool   `json:"acceptRisk"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	audit, known := lifecycleAudit[in.Action]
	if !known {
		s.FieldProblem(w, r, "action", "Ação desconhecida.")
		return
	}
	if in.Action == shoplife.Delete {
		if in.Orders == shoplife.ChooseForce {
			if !in.Risk {
				s.FieldProblem(w, r, "acceptRisk", "Confirme que você assume o risco de excluir com encomendas em andamento.")
				return
			}
			audit = "SHOP_DELETION_FORCED" // the record that the risk was accepted, and by whom
		}
		if !s.confirmPassword(w, r, p.UserID, in.Password) {
			return
		}
	}
	out := lifecycleView{Owner: true}
	wrongName := false
	err := s.shopTx(r, p, audit, func(tx pgx.Tx) (err error) {
		if in.Action == shoplife.Delete {
			current, err := shoplife.Read(r.Context(), tx, time.Now())
			if err != nil {
				return err
			}
			if strings.TrimSpace(in.Name) != current.Name {
				wrongName = true
				return errors.New("name")
			}
		}
		out.State, err = shoplife.Act(r.Context(), tx, in.Action, in.Orders, time.Now())
		return err
	})
	switch {
	case wrongName:
		s.FieldProblem(w, r, "name", "Escreva o nome da loja exatamente como ele aparece.")
	case errors.Is(err, shoplife.ErrBlocked):
		comum.Problem(w, r, http.StatusConflict, "SHOP_BLOCKED", "A loja foi tirada do ar pela plataforma e não pode ser excluída agora. Fale com o suporte.")
	case errors.Is(err, shoplife.ErrChoose):
		comum.Problem(w, r, http.StatusConflict, "ORDERS_PENDING", "A loja não pode ser excluída agora porque há encomendas em andamento. Escolha esperar por elas ou excluir assim mesmo.")
	case errors.Is(err, shoplife.ErrForceOff):
		comum.Problem(w, r, http.StatusConflict, "FORCE_NOT_ALLOWED", "Excluir com encomendas em andamento não está disponível. Escolha esperar por elas.")
	case errors.Is(err, shoplife.ErrByPlatform):
		comum.Problem(w, r, http.StatusConflict, "REMOVED_BY_PLATFORM", "A administração da plataforma está removendo esta loja. Fale com o suporte.")
	case errors.Is(err, shoplife.ErrDeleting):
		comum.Problem(w, r, http.StatusConflict, "SHOP_DELETING", "A exclusão está agendada. Cancele a exclusão antes.")
	case errors.Is(err, shoplife.ErrGone):
		comum.Problem(w, r, http.StatusGone, "SHOP_ERASED", "Esta loja já foi excluída.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}
