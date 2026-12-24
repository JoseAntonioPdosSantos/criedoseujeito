package trust

// Scenario is a ready example for the simulator and the tests.
type Scenario struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Input Input  `json:"input"`
}

// Scenarios are the cases the rules must treat well.
func Scenarios() []Scenario {
	base := Input{Kind: "PJ", ShopAgeDays: 200, CompanyAgeDays: 900, RegistryStatus: "ATIVA", Compatibility: "DIRETA", EmailVerified: true, PhoneVerified: true, Configured: 4}
	with := func(change func(*Input)) Input {
		in := base
		change(&in)
		return in
	}
	return []Scenario{
		{"pj-nova", "PJ recém-aberta e legítima", with(func(i *Input) { i.ShopAgeDays, i.CompanyAgeDays = 3, 10 })},
		{"pf-sem-historico", "PF sem histórico", Input{Kind: "PF", ShopAgeDays: 5, CompanyAgeDays: -1, EmailVerified: true}},
		{"mei-pouco-volume", "MEI com pouco volume", with(func(i *Input) { i.EligibleOrders, i.ConfirmedDeliveries, i.DistinctConsumers = 4, 2, 2 })},
		{"cnae-secundario", "CNAE secundário compatível", with(func(i *Input) { i.Compatibility = "SECUNDARIA_COMPATIVEL" })},
		{"cnae-divergente", "Divergência isolada de CNAE", with(func(i *Input) { i.Compatibility = "DIVERGENTE" })},
		{"provedor-fora", "Consulta de CNPJ indisponível", with(func(i *Input) { i.RegistryStatus, i.ProviderUnavailable, i.Compatibility = "", true, "INDETERMINADA" })},
		{"conta-comprometida", "Empresa antiga com conta comprometida", with(func(i *Input) {
			i.ShopAgeDays, i.EligibleOrders, i.ConfirmedDeliveries, i.DistinctConsumers = 900, 200, 150, 90
			i.OrderReviews, i.OrderRating, i.AccountCompromise, i.OpenComplaints = 80, 4.8, true, 3
		})},
		{"artificial", "Pedidos e avaliações artificiais", with(func(i *Input) {
			i.EligibleOrders, i.ConfirmedDeliveries, i.DistinctConsumers, i.OrderReviews, i.OrderRating = 60, 50, 2, 50, 5
			i.ManipulationProved, i.ReviewBurst = 2, true
		})},
		{"externas-sem-evidencia", "Muitas avaliações externas e nenhuma evidência", with(func(i *Input) { i.ExternalReviews = 500 })},
		{"nao-entregas", "Relatos independentes de não entrega", with(func(i *Input) { i.EligibleOrders, i.NotReceivedReports, i.OpenComplaints = 20, 6, 5 })},
		{"consolidada", "Operação consolidada", with(func(i *Input) {
			i.IdentityProved, i.Representation = true, true
			i.EligibleOrders, i.ConfirmedDeliveries, i.DistinctConsumers, i.RecurringConsumers, i.OrderReviews, i.OrderRating = 300, 220, 140, 40, 90, 4.8
		})},
		{"inativa", "Operação parada", with(func(i *Input) { i.ShopAgeDays = 700 })},
		{"varias-lojas", "Mesma pessoa com várias lojas legítimas", with(func(i *Input) {
			i.IdentityProved, i.ShopAgeDays, i.EligibleOrders, i.ConfirmedDeliveries, i.DistinctConsumers = true, 15, 6, 4, 4
		})},
		{"ligada-a-bloqueada", "Loja nova de quem responde por outra bloqueada", with(func(i *Input) { i.ShopAgeDays, i.IdentityConflict = 2, true })},
		{"sazonal", "Empresa sazonal", with(func(i *Input) { i.EligibleOrders, i.ConfirmedDeliveries, i.DistinctConsumers = 90, 40, 30 })},
	}
}
