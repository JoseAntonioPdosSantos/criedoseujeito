package admin

import (
	"encoding/json"
	"errors"
	"net/http"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/chat"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/defaults"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

// The platform's default configuration (decision 0025): what a new shop is
// given a copy of. Changing it never changes a shop that already has its copy.

func (s *server) adminDefaults(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var out map[string]int
	err := pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		out, err = defaults.List(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"defaults": out})
}

func (s *server) adminDefault(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var value json.RawMessage
	var version int
	err := pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		version, err = defaults.GetVersion(r.Context(), tx, r.PathValue("key"), &value)
		return err
	})
	if errors.Is(err, defaults.ErrMissing) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Configuração padrão não encontrada")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"key": r.PathValue("key"), "version": version, "value": value})
}

func (s *server) adminSaveDefault(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	key := r.PathValue("key")
	var raw json.RawMessage
	if !comum.DecodeUpTo(w, r, &raw, 1<<20) {
		return
	}
	var value any
	switch key {
	case defaults.ChatMenu:
		var m chat.Menu
		if json.Unmarshal(raw, &m) != nil || m.Validate() != nil || m.Messages.OrderLinkNote == "" || m.Messages.NoInstagram == "" || m.Messages.OrderCode == "" {
			s.FieldProblem(w, r, "value", "Menu padrão inválido: confira as telas, as palavras-chave e as três mensagens.")
			return
		}
		value = m
	case defaults.Catalog:
		var c struct {
			Policy catalog.Policy `json:"policy"`
		}
		if json.Unmarshal(raw, &c) != nil || (c.Policy.Mode != catalog.ByWeight && c.Policy.Mode != catalog.FixedPrice) ||
			c.Policy.ToleranceBps < 0 || c.Policy.ToleranceBps > 10000 {
			s.FieldProblem(w, r, "value", "Modelo de preço inválido.")
			return
		}
		value = c
	case defaults.Shop:
		var c struct {
			TrialDays int    `json:"trialDays"`
			AboutText string `json:"aboutText"`
			Plan      string `json:"defaultPlan"`
		}
		if json.Unmarshal(raw, &c) != nil || c.TrialDays < 0 || c.TrialDays > 365 {
			s.FieldProblem(w, r, "value", "Dias de teste de 0 a 365.")
			return
		}
		if c.AboutText = strings.TrimSpace(c.AboutText); utf8.RuneCountInString(c.AboutText) > 1000 || strings.ContainsRune(c.AboutText, 0) {
			s.FieldProblem(w, r, "value", "O texto sobre a loja tem até 1000 caracteres.")
			return
		}
		list, err := plans.List(r.Context(), s.Pool)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !slices.ContainsFunc(list, func(p plans.Plan) bool { return p.Code == c.Plan && p.Open && p.Latest.EndsOn == nil }) {
			s.FieldProblem(w, r, "value", "Escolha, como plano padrão, um plano aberto a novos clientes (defaultPlan).")
			return
		}
		value = c
	default:
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Configuração padrão não encontrada")
		return
	}
	var version int
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		version, err = defaults.Save(r.Context(), tx, key, value)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"key": key, "version": version})
}
