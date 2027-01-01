// Package mcpauth is who an assistant acts for (decision 0066): the applications the platform registered, what a
// person allowed one of them to read in one shop, the short credentials that carry it and what turns them off. It
// knows nothing of the tools.
package mcpauth

import (
	"slices"

	"criedoseujeito/api/internal/identity"
)

// Scope is one thing a person may allow an application to read.
type Scope struct {
	Name  string
	Label string
	// OwnerOnly is kept from who only serves the shop, as the panel keeps it.
	OwnerOnly bool
}

// Scopes lists them all, in the order they are shown. Every one of them only reads.
var Scopes = []Scope{
	{Name: "production:read", Label: "Produção por dia: produtos e quantidades"},
	{Name: "orders:read", Label: "Resumo dos pedidos e seus valores, sem dados de clientes"},
	{Name: "schedule:read", Label: "Agenda: vagas e datas fechadas"},
	{Name: "catalog:read", Label: "Cardápio publicado"},
	{Name: "reviews:read", Label: "Avaliações"},
	{Name: "finance:read", Label: "Valores do mês", OwnerOnly: true},
	{Name: "costs:read", Label: "Custos e margem por produto", OwnerOnly: true},
	{Name: "customers:read", Label: "Contagem de clientes que não voltaram, sem nomes", OwnerOnly: true},
}

// ScopeNames lists the names.
func ScopeNames() []string {
	out := make([]string, len(Scopes))
	for i, s := range Scopes {
		out[i] = s.Name
	}
	return out
}

// Allowed is what of the asked scopes a role of the shop may have. Production, and any role not named, has none.
func Allowed(role identity.Role, asked []string) []string {
	out := []string{}
	if role != identity.RoleOwner && role != identity.RoleAttendant {
		return out
	}
	for _, s := range Scopes {
		if slices.Contains(asked, s.Name) && (role == identity.RoleOwner || !s.OwnerOnly) {
			out = append(out, s.Name)
		}
	}
	return out
}
