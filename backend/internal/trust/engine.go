// Package trust weighs what the platform knows about a shop. It keeps two separate numbers, confidence and risk,
// from 0 to 100. Neither is a probability nor a verdict: little confidence may only mean little history, and risk
// never proves fraud. The same function answers the real assessment and the simulator.
package trust

import (
	"fmt"
	"slices"
)

// PolicyVersion changes whenever a rule, a weight or a threshold does.
const PolicyVersion = 1

// Input is everything the rules look at. No personal data goes in.
type Input struct {
	Kind string `json:"kind"` // PF, PJ or "" (unknown, as in shops from before)
	// Ages in days.
	ShopAgeDays    int `json:"shopAgeDays"`
	CompanyAgeDays int `json:"companyAgeDays"` // -1 when unknown
	// Company register.
	RegistryStatus string `json:"registryStatus"` // as package registry names them, "" when never consulted
	RegistryStale  bool   `json:"registryStale"`
	Compatibility  string `json:"compatibility"` // as package cnae names it

	EmailVerified  bool `json:"emailVerified"`
	PhoneVerified  bool `json:"phoneVerified"`
	IdentityProved bool `json:"identityProved"` // checked beyond the form of the CPF
	Representation bool `json:"representationProved"`
	Configured     int  `json:"configured"` // 0 to 5 steps of the shop's set up

	EligibleOrders      int `json:"eligibleOrders"` // accepted and past their day
	ConfirmedDeliveries int `json:"confirmedDeliveries"`
	DistinctConsumers   int `json:"distinctConsumers"` // among the confirmed
	RecurringConsumers  int `json:"recurringConsumers"`

	OrderReviews      int     `json:"orderReviews"`
	OrderRating       float64 `json:"orderRating"`
	ExternalReviews   int     `json:"externalReviews"` // contact confirmed
	ResolvedComplaint int     `json:"resolvedComplaints"`

	OpenComplaints           int  `json:"openComplaints"` // from distinct people
	NotReceivedReports       int  `json:"notReceivedReports"`
	ManipulationProved       int  `json:"manipulationProved"`
	IdentityConflict         bool `json:"identityConflict"`
	AccountCompromise        bool `json:"accountCompromise"`
	ReviewBurst              bool `json:"reviewBurst"`
	OrderBurstWithComplaints bool `json:"orderBurstWithComplaints"`
	AbruptChange             bool `json:"abruptChange"`
	ProviderUnavailable      bool `json:"providerUnavailable"` // never counts against anyone
}

// Signal is one rule that applied, in words with no personal data.
type Signal struct {
	ID     string `json:"id"`
	Points int    `json:"points"`
	Reason string `json:"reason"`
}

// Assessment is the answer.
type Assessment struct {
	Policy       int      `json:"policyVersion"`
	Trust        int      `json:"trust"`
	Risk         int      `json:"risk"`
	Confidence   []Signal `json:"trustSignals"`
	Concerns     []Signal `json:"riskSignals"`
	Profile      string   `json:"profile"`   // NOVA, EM_EVOLUCAO, CONSOLIDADA, HISTORICO_LIMITADO
	Band         string   `json:"band"`      // NORMAL, MONITORAR, REVISAR, PRIORIDADE
	Sample       string   `json:"sample"`    // how much there is to go on: BAIXA, MEDIA, ALTA
	Suggested    string   `json:"suggested"` // what a person might do; nothing is done by itself
	Alerts       []string `json:"alerts"`
	Missing      []string `json:"missing"`      // what is not known
	Corroborated int      `json:"corroborated"` // strong signals
}

// Bands of risk.
const (
	Normal   = "NORMAL"
	Watch    = "MONITORAR"
	Review   = "REVISAR"
	Priority = "PRIORIDADE"
)

// Clamp keeps the numbers possible: nobody confirms more deliveries than there were, nor has more people than
// deliveries.
func (in Input) Clamp() Input {
	pos := func(v *int) { *v = max(*v, 0) }
	for _, v := range []*int{&in.ShopAgeDays, &in.EligibleOrders, &in.ConfirmedDeliveries, &in.DistinctConsumers, &in.RecurringConsumers,
		&in.OrderReviews, &in.ExternalReviews, &in.ResolvedComplaint, &in.OpenComplaints, &in.NotReceivedReports, &in.ManipulationProved} {
		pos(v)
	}
	in.ConfirmedDeliveries = min(in.ConfirmedDeliveries, in.EligibleOrders)
	in.DistinctConsumers = min(in.DistinctConsumers, in.ConfirmedDeliveries)
	in.RecurringConsumers = min(in.RecurringConsumers, in.DistinctConsumers)
	in.OrderReviews = min(in.OrderReviews, in.EligibleOrders)
	in.NotReceivedReports = min(in.NotReceivedReports, in.EligibleOrders)
	in.OrderRating = min(max(in.OrderRating, 0), 5)
	in.Configured = min(max(in.Configured, 0), 5)
	return in
}

// Assess applies the rules.
func Assess(raw Input) Assessment {
	in := raw.Clamp()
	out := Assessment{Policy: PolicyVersion, Confidence: []Signal{}, Concerns: []Signal{}, Alerts: []string{}, Missing: []string{}}
	trust := func(id string, points int, reason string) {
		if points > 0 {
			out.Confidence = append(out.Confidence, Signal{id, points, reason})
			out.Trust += points
		}
	}
	strong := 0
	risk := func(id string, points int, reason string, heavy bool) {
		if points > 0 {
			out.Concerns = append(out.Concerns, Signal{id, points, reason})
			out.Risk += points
			if heavy {
				strong++
			}
		}
	}
	yes := func(b bool, p int) int {
		if b {
			return p
		}
		return 0
	}

	trust("contato.email", yes(in.EmailVerified, 5), "E-mail confirmado")
	trust("contato.celular", yes(in.PhoneVerified, 7), "Celular confirmado")
	trust("identidade.comprovada", yes(in.IdentityProved, 10), "Identidade comprovada")
	trust("identidade.representacao", yes(in.Representation, 8), "Representação da empresa comprovada")
	trust("cadastro.ativo", yes(in.Kind == "PJ" && in.RegistryStatus == "ATIVA" && !in.RegistryStale, 8), "Cadastro da empresa consultado como ativo")
	trust("cadastro.cnae", yes(in.Kind == "PJ" && (in.Compatibility == "DIRETA" || in.Compatibility == "SECUNDARIA_COMPATIVEL"), 3), "Atividade registrada compatível com o que oferece")
	trust("cadastro.tempo", yes(in.Kind == "PJ" && in.CompanyAgeDays >= 730, 2), "Empresa registrada há mais de dois anos")
	trust("loja.configurada", in.Configured, "Loja configurada")
	// Evidence from others weighs most, and each person counts once.
	trust("entregas.confirmadas", min(min(in.ConfirmedDeliveries, in.DistinctConsumers*2), 25), fmt.Sprintf("Entregas confirmadas por %d consumidores", in.DistinctConsumers))
	trust("entregas.recorrencia", min(in.RecurringConsumers*2, 8), "Consumidores que voltaram")
	if in.OrderReviews >= 5 && in.OrderRating >= 4 {
		trust("avaliacoes.pedido", min(in.OrderReviews/2+int((in.OrderRating-4)*5), 15), "Boas avaliações ligadas a encomendas")
	}
	trust("avaliacoes.externas", min(in.ExternalReviews/4, 5), "Avaliações externas com contato confirmado")
	trust("atendimento.resolvido", min(in.ResolvedComplaint*2, 6), "Reclamações resolvidas")

	// Weak context: never enough on its own for anything.
	risk("contexto.empresa_nova", yes(in.Kind == "PJ" && in.CompanyAgeDays >= 0 && in.CompanyAgeDays < 30, 3), "Empresa registrada há menos de 30 dias", false)
	risk("contexto.cnae_diferente", yes(in.Kind == "PJ" && in.Compatibility == "DIVERGENTE" && !in.ProviderUnavailable, 12), "Atividade registrada diferente do que oferece", false)
	risk("cadastro.irregular", yes(slices.Contains([]string{"SUSPENSA", "INAPTA", "BAIXADA", "NULA"}, in.RegistryStatus), 30), "Cadastro da empresa não está ativo", false)
	risk("identidade.conflito", yes(in.IdentityConflict, 40), "Divergência de identidade ou vínculo com evidências", true)
	risk("conta.comprometida", yes(in.AccountCompromise, 60), "Indícios de conta comprometida", true)
	risk("fraude.manipulacao", min(in.ManipulationProved*25, 50), "Manipulação comprovada de pedidos ou avaliações", true)
	// One complaint is service quality; several independent people are a signal.
	risk("reclamacoes.independentes", min(max(in.OpenComplaints-1, 0)*8, 30), "Reclamações de pessoas diferentes em aberto", in.OpenComplaints >= 3)
	if in.NotReceivedReports >= 2 && in.EligibleOrders > 0 && in.NotReceivedReports*5 >= in.EligibleOrders {
		risk("entregas.nao_recebidas", min(in.NotReceivedReports*8, 30), "Relatos independentes de encomenda não recebida", in.NotReceivedReports >= 3)
	}
	risk("anomalia.avaliacoes", yes(in.ReviewBurst, 20), "Concentração incomum de avaliações", false)
	risk("anomalia.pedidos", yes(in.OrderBurstWithComplaints, 25), "Explosão de pedidos acompanhada de denúncias", true)
	risk("anomalia.mudanca", yes(in.AbruptChange, 10), "Mudança brusca de catálogo ou contatos", false)

	out.Trust, out.Risk, out.Corroborated = min(out.Trust, 100), min(out.Risk, 100), strong
	sample := in.ConfirmedDeliveries + in.OrderReviews
	switch {
	case sample >= 30 && in.DistinctConsumers >= 15:
		out.Sample = "ALTA"
	case sample >= 8:
		out.Sample = "MEDIA"
	default:
		out.Sample = "BAIXA"
	}
	switch {
	case out.Sample == "BAIXA" && in.ShopAgeDays < 60:
		out.Profile = "NOVA"
	case out.Sample == "BAIXA":
		out.Profile = "HISTORICO_LIMITADO"
	case out.Sample == "ALTA" && out.Trust >= 50:
		out.Profile = "CONSOLIDADA"
	default:
		out.Profile = "EM_EVOLUCAO"
	}
	// High bands ask for at least one strong signal: a pile of weak ones only asks for watching.
	switch {
	case out.Risk >= 75 && strong > 0:
		out.Band, out.Suggested = Priority, "Revisão prioritária por uma pessoa"
	case out.Risk >= 50 && strong > 0:
		out.Band, out.Suggested = Review, "Analisar e pedir verificação adicional"
	case out.Risk >= 25:
		out.Band, out.Suggested = Watch, "Acompanhar mais de perto"
	default:
		out.Band, out.Suggested = Normal, "Operação normal"
	}
	alert := func(on bool, name string) {
		if on {
			out.Alerts = append(out.Alerts, name)
		}
	}
	alert(in.IdentityConflict, "POSSIVEL_LOJA_FALSA")
	alert(in.ReviewBurst || in.ManipulationProved > 0, "REPUTACAO_ARTIFICIAL")
	alert(in.OrderBurstWithComplaints || in.NotReceivedReports >= 3, "FRAUDE_COMERCIAL")
	alert(in.AccountCompromise, "COMPROMETIMENTO_DE_CONTA")
	alert(in.OrderReviews >= 5 && in.OrderRating > 0 && in.OrderRating < 3, "QUALIDADE")
	alert(slices.Contains([]string{"SUSPENSA", "INAPTA", "BAIXADA", "NULA"}, in.RegistryStatus), "PENDENCIA_CADASTRAL")

	missing := func(on bool, what string) {
		if on {
			out.Missing = append(out.Missing, what)
		}
	}
	missing(in.Kind == "", "tipo de cadastro (PF ou PJ)")
	missing(in.Kind == "PJ" && (in.RegistryStatus == "" || in.ProviderUnavailable), "consulta do CNPJ")
	missing(!in.PhoneVerified, "celular confirmado")
	missing(!in.IdentityProved, "identidade comprovada")
	missing(in.ConfirmedDeliveries == 0, "entregas confirmadas")
	return out
}
