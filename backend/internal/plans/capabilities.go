package plans

import "os"

// A capability is something a plan may include or limit, named and checked (decision 0065). This is the list of
// what the program can do; which plan has which is data, set by the platform. Only a VALIDATED one is ever part of
// an offer shown to a shop.

// States of a capability.
const (
	Validated = "VALIDATED" // enforced by the server and covered by the named test
	Planned   = "PLANNED"   // does not exist: kept as a way forward, never offered
)

// Capability is one of them. Key is the field of Limits or Features that holds it.
type Capability struct {
	Key   string `json:"key"`
	Label string `json:"label"`
	// Kind is FEATURE (on or off) or LIMIT (a number; empty is no limit).
	Kind  string `json:"kind"`
	State string `json:"state"`
	Owner string `json:"owner"`
	// Test is the Go test that holds the rule.
	Test string `json:"test,omitempty"`
}

// Capabilities lists them all, in the order they are shown.
func Capabilities() []Capability {
	integrations, integrationsTest := Planned, ""
	if os.Getenv("MC_FEATURE_MCP") == "on" {
		integrations, integrationsTest = Validated, "TestMCPSwitchesPlanAndLimits"
	}
	growth, growthTest := Planned, ""
	if os.Getenv("MC_FEATURE_GROWTH") == "on" {
		growth, growthTest = Validated, "TestCampaignFromYesToSimulation"
	}
	intelligence, intelligenceTest := Planned, ""
	if os.Getenv("MC_FEATURE_INTELLIGENCE") == "on" {
		intelligence, intelligenceTest = Validated, "TestDemandOnlyAboveTheThresholds"
	}
	return []Capability{
		{"maxMonthlyOrders", "Encomendas por mês (acima disso continuam entrando, com aviso)", "LIMIT", Validated, "pedidos", "TestTheFreeLimitNeverBlocksAnOrder"},
		{"maxProducts", "Produtos ativos", "LIMIT", Validated, "catálogo", "TestThePlanLimitsProductsAndPhotos"},
		{"maxProductPhotos", "Produtos com foto", "LIMIT", Validated, "catálogo", "TestThePlanLimitsProductsAndPhotos"},
		{"maxUsers", "Usuários da loja", "LIMIT", Validated, "equipe", "TestThePlanRestrictsFeaturesTeamAndWhatsApp"},
		{"maxWhatsApp", "Conexões de WhatsApp", "LIMIT", Validated, "atendimento", "TestTheLastWhatsAppPlaceOfThePlanIsTakenOnce"},
		{"maxReportDays", "Dias por período no relatório de custos", "LIMIT", Validated, "custos", "TestCapabilitiesAreAppliedByTheServer"},
		{"costControl", "Custo e margem por produto", "FEATURE", Validated, "custos", "TestThePlanRestrictsFeaturesTeamAndWhatsApp"},
		{"sheets", "Fichas técnicas", "FEATURE", Validated, "custos", "TestThePlanRestrictsFeaturesTeamAndWhatsApp"},
		{"supplies", "Insumos", "FEATURE", Validated, "custos", "TestThePlanRestrictsFeaturesTeamAndWhatsApp"},
		{"simulation", "Simulação de preço e metas", "FEATURE", Validated, "custos", "TestCapabilitiesAreAppliedByTheServer"},
		{"maxCategories", "Categorias", "LIMIT", Planned, "catálogo", ""},
		{"branding", "Níveis de identidade visual", "FEATURE", Planned, "marca", ""},
		{"reports", "Níveis de relatórios gerenciais", "FEATURE", Planned, "relatórios", ""},
		{"support", "Suporte prioritário", "FEATURE", Planned, "plataforma", ""},
		{"permissions", "Permissões ajustáveis", "FEATURE", Planned, "equipe", ""},
		{"export", "Exportação de dados", "FEATURE", Planned, "plataforma", ""},
		{"automations", "Automações de aviso e fidelização", "FEATURE", Planned, "atendimento", ""},
		// Chosen by plan only where the platform turned the assistants' access on: elsewhere it does not exist.
		{"integrations", "Conexão de assistentes (MCP)", "FEATURE", integrations, "integrações", integrationsTest},
		{"growth", "Oportunidades e campanhas", "FEATURE", growth, "crescimento", growthTest},
		{"intelligence", "Demanda agregada da cidade", "FEATURE", intelligence, "mercado", intelligenceTest},
		{"copilot", "Assistente de leitura da produção e da margem", "FEATURE", Planned, "relatórios", ""},
	}
}
