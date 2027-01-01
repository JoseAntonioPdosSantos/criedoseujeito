// Package mcpauth is who an assistant acts for (decision 0066): the applications the platform registered, what a
// person allowed one of them to read in one shop, the short credentials that carry it and what turns them off. It
// knows nothing of the tools.
package mcpauth

import (
	"os"
	"slices"

	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/identity"
)

// Scope is one thing a person may allow an application to read.
type Scope struct {
	Name  string
	Label string
	// OwnerOnly is kept from who only serves the shop, as the panel keeps it.
	OwnerOnly bool
	// Write changes something, after approval; Alert is the list of what is waiting. Each has its own switch.
	Write, Alert bool
	// Feature is the switch of the function the permission belongs to (decisions 0070 and 0071); empty: none.
	Feature string
}

// Writing and Alerting say whether the changes and the alerts are turned on here (decision 0067).
func Writing() bool  { return os.Getenv("MC_FEATURE_MCP_WRITE") == "on" }
func Alerting() bool { return os.Getenv("MC_FEATURE_MCP_ALERTS") == "on" }

func (s Scope) on() bool {
	return (!s.Write || Writing()) && (!s.Alert || Alerting()) && (s.Feature == "" || feature.Env(s.Feature))
}

// Offered lists the scopes that exist here now.
func Offered() []Scope {
	return slices.DeleteFunc(slices.Clone(Scopes), func(s Scope) bool { return !s.on() })
}

// Scopes lists them all, in the order they are shown.
var Scopes = []Scope{
	{Name: "production:read", Label: "Produção por dia: produtos e quantidades"},
	{Name: "orders:read", Label: "Resumo dos pedidos e seus valores, sem dados de clientes"},
	{Name: "schedule:read", Label: "Agenda: vagas e datas fechadas"},
	{Name: "catalog:read", Label: "Cardápio publicado"},
	{Name: "reviews:read", Label: "Avaliações"},
	{Name: "finance:read", Label: "Valores do mês", OwnerOnly: true},
	{Name: "costs:read", Label: "Custos e margem por produto", OwnerOnly: true},
	{Name: "customers:read", Label: "Contagem de clientes que não voltaram, sem nomes", OwnerOnly: true},
	{Name: "alerts:read", Label: "O que pede atenção: pedidos sem resposta, agenda vazia, avaliações", OwnerOnly: true, Alert: true},
	{Name: "growth:read", Label: "Oportunidades, públicos em números e resultados de campanhas", OwnerOnly: true, Feature: feature.Growth},
	{Name: "campaign:write", Label: "Mudar: guardar rascunho de campanha", OwnerOnly: true, Write: true, Feature: feature.Growth},
	{Name: "rfq:read", Label: "Pedidos de orçamento que combinam com a loja, sem quem pede", OwnerOnly: true, Feature: feature.RFQ},
	{Name: "rfq:write", Label: "Mudar: enviar propostas de orçamento", OwnerOnly: true, Write: true, Feature: feature.RFQ},
	{Name: "supply:read", Label: "Necessidade de insumos, ofertas e cotações", OwnerOnly: true, Feature: feature.Supply},
	{Name: "supply:write", Label: "Mudar: pedir cotação e entrar em compra coletiva", OwnerOnly: true, Write: true, Feature: feature.Supply},
	{Name: "intelligence:read", Label: "Demanda agregada de uma cidade", OwnerOnly: true, Feature: feature.Intelligence},
	{Name: "integrations:read", Label: "Aplicativos conectados à loja e suas permissões", OwnerOnly: true, Feature: feature.Connect},
	{Name: "integrations:write", Label: "Mudar: encerrar conexões de aplicativos", OwnerOnly: true, Write: true, Feature: feature.Connect},
	{Name: "webhooks:read", Label: "Estado dos avisos enviados a outros sistemas", OwnerOnly: true, Feature: feature.Connect},
	{Name: "schedule:write", Label: "Mudar: fechar e reabrir datas", OwnerOnly: true, Write: true},
	{Name: "ready:write", Label: "Mudar: quantidades de pronta entrega", Write: true},
	{Name: "reviews:write", Label: "Mudar: responder avaliações", OwnerOnly: true, Write: true},
	{Name: "pricing:write", Label: "Mudar: preços no rascunho do cardápio", OwnerOnly: true, Write: true},
	{Name: "catalog:write", Label: "Mudar: produtos no rascunho do cardápio", OwnerOnly: true, Write: true},
	{Name: "orders:write", Label: "Mudar: confirmar e recusar pedidos", Write: true},
	{Name: "orders:cancel", Label: "Mudar: cancelar pedidos confirmados", Write: true},
	{Name: "payments:refund", Label: "Estorno (o sistema não processa pagamentos)", OwnerOnly: true, Write: true},
}

// Purpose is what a connection is for. It bounds the scopes, whatever the role allows: an assistant set up for the
// kitchen never reads the month's money, even if the owner marks it.
type Purpose struct {
	Name  string
	Label string
	// scopes it may carry; nil: any.
	scopes []string
}

// Purposes are the ones offered, the first by default.
var Purposes = []Purpose{
	{Name: "GESTAO", Label: "Gestão da loja"},
	{Name: "ATENDIMENTO", Label: "Atendimento a clientes",
		scopes: []string{"production:read", "orders:read", "schedule:read", "catalog:read", "reviews:read"}},
	{Name: "PRODUCAO", Label: "Produção", scopes: []string{"production:read", "schedule:read", "catalog:read"}},
}

// PurposeNamed finds one; an empty name is the first.
func PurposeNamed(name string) (Purpose, bool) {
	for _, p := range Purposes {
		if p.Name == name || name == "" {
			return p, true
		}
	}
	return Purpose{}, false
}

// Within is what of the scopes the purpose carries.
func (p Purpose) Within(scopes []string) []string {
	if p.scopes == nil {
		return scopes
	}
	return slices.DeleteFunc(slices.Clone(scopes), func(s string) bool { return !slices.Contains(p.scopes, s) })
}

// ScopeNames lists the names of the ones offered.
func ScopeNames() []string {
	out := []string{}
	for _, s := range Offered() {
		out = append(out, s.Name)
	}
	return out
}

// Allowed is what of the asked scopes a role of the shop may have. Production, and any role not named, has none.
func Allowed(role identity.Role, asked []string) []string {
	out := []string{}
	if role != identity.RoleOwner && role != identity.RoleAttendant {
		return out
	}
	for _, s := range Offered() {
		if slices.Contains(asked, s.Name) && (role == identity.RoleOwner || !s.OwnerOnly) {
			out = append(out, s.Name)
		}
	}
	return out
}
