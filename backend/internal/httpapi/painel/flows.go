package painel

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/whatsapp"
)

// Attendance flows by WhatsApp connection (decision 0036). The shop's own menu (GET/PUT /shop/menu) is the default flow
// and keeps working exactly as before; here are the custom flows a connection can use instead.

func (s *server) flowFail(w http.ResponseWriter, r *http.Request, err error) {
	var inUse *chat.FlowInUseError
	switch {
	case errors.Is(err, chat.ErrFlowNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Fluxo não encontrado")
	case errors.Is(err, chat.ErrConnectionNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Conexão não encontrada")
	case errors.Is(err, chat.ErrFlowNameTaken):
		comum.Problem(w, r, http.StatusConflict, "FLOW_NAME_TAKEN", "Já existe um fluxo com este nome")
	case errors.Is(err, chat.ErrTooManyFlows):
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY_FLOWS", "Cada loja pode ter até 20 fluxos personalizados")
	case errors.As(err, &inUse):
		details := make([]map[string]string, 0, len(inUse.Connections))
		for _, c := range inUse.Connections {
			details = append(details, map[string]string{"id": c.ID, "label": c.Label})
		}
		comum.Problem(w, r, http.StatusConflict, "FLOW_IN_USE", "Este fluxo está em uso: escolha outro fluxo para as conexões antes de remover", details...)
	default:
		s.Fail(w, r, err)
	}
}

// flowBody is what the shop sends to make or change a flow.
type flowBody struct {
	Name    string    `json:"name"`
	Enabled *bool     `json:"enabled"`
	Menu    chat.Menu `json:"menu"`
}

// valid checks a flow like the default menu is checked, and the name.
func (b *flowBody) valid(w http.ResponseWriter, r *http.Request) bool {
	name, err := chat.CleanFlowName(b.Name)
	if err != nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Fluxo inválido", map[string]string{"field": "name", "message": err.Error()})
		return false
	}
	b.Name = name
	if b.Menu.Triggers == nil {
		b.Menu.Triggers = []string{}
	}
	if err := b.Menu.Validate(); err != nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Menu inválido", map[string]string{"field": "menu", "message": err.Error()})
		return false
	}
	return true
}

func (s *server) listFlows(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out struct {
		Default struct {
			Enabled     bool `json:"enabled"`
			Connections int  `json:"connections"`
		} `json:"default"`
		Flows []chat.FlowSummary `json:"flows"`
		Max   int                `json:"max"`
	}
	out.Max = chat.MaxFlows
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		if out.Default.Enabled, _, err = chat.Config(r.Context(), tx); err != nil {
			return err
		}
		out.Flows, out.Default.Connections, err = chat.Flows(r.Context(), tx)
		return err
	})
	if err != nil {
		s.flowFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) getFlow(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out struct {
		chat.Flow
		Connections []chat.ConnectionRef `json:"connections"`
	}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		out.Flow, out.Connections, err = chat.GetFlow(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.flowFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// createFlow always copies: from the shop's default flow or from another flow, named in copyFrom. Nothing is
// installed by itself.
func (s *server) createFlow(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Name     string `json:"name"`
		CopyFrom string `json:"copyFrom"` // "default" or the id of a flow
		Enabled  *bool  `json:"enabled"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.CopyFrom == "" {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Escolha de onde copiar o fluxo", map[string]string{"field": "copyFrom", "message": "use \"default\" ou o id de um fluxo"})
		return
	}
	name, err := chat.CleanFlowName(in.Name)
	if err != nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Fluxo inválido", map[string]string{"field": "name", "message": err.Error()})
		return
	}
	var flow chat.Flow
	err = s.shopTx(r, p, "FLOW_CREATED", func(tx pgx.Tx) error {
		var menu chat.Menu
		if in.CopyFrom == "default" {
			if _, m, err := chat.Config(r.Context(), tx); err != nil {
				return err
			} else {
				menu = m
			}
		} else {
			src, _, err := chat.GetFlow(r.Context(), tx, in.CopyFrom)
			if err != nil {
				return err
			}
			menu = src.Menu
		}
		enabled := in.Enabled == nil || *in.Enabled
		f, err := chat.CreateFlow(r.Context(), tx, name, enabled, menu)
		flow = f
		return err
	})
	if err != nil {
		s.flowFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, flow)
}

func (s *server) putFlow(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in flowBody
	if !comum.Decode(w, r, &in) || !in.valid(w, r) {
		return
	}
	if in.Enabled == nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Informe se o fluxo está habilitado", map[string]string{"field": "enabled", "message": "obrigatório"})
		return
	}
	var flow chat.Flow
	err := s.shopTx(r, p, "FLOW_UPDATED", func(tx pgx.Tx) (err error) {
		flow, err = chat.UpdateFlow(r.Context(), tx, r.PathValue("id"), in.Name, *in.Enabled, in.Menu)
		return err
	})
	if err != nil {
		s.flowFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, flow)
}

func (s *server) deleteFlow(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "FLOW_DELETED", func(tx pgx.Tx) error {
		return chat.DeleteFlow(r.Context(), tx, r.PathValue("id"))
	})
	if err != nil {
		s.flowFail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// assignFlow makes a connection use a custom flow, or the default one (flowId null).
func (s *server) assignFlow(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		FlowID *string `json:"flowId"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	flowID := ""
	if in.FlowID != nil {
		flowID = *in.FlowID
	}
	var changed bool
	err := s.shopTx(r, p, "WHATSAPP_FLOW_ASSIGNED", func(tx pgx.Tx) (err error) {
		changed, err = chat.AssignFlow(r.Context(), tx, r.PathValue("id"), flowID)
		return err
	})
	if err != nil {
		s.flowFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"connectionId": r.PathValue("id"), "flowId": in.FlowID, "reset": changed})
}

// connectionView is a WhatsApp connection with the flow it uses: none is the shop's default flow.
type connectionView struct {
	whatsapp.Connection
	FlowID   *string `json:"flowId"`
	FlowName string  `json:"flowName,omitempty"`
}
