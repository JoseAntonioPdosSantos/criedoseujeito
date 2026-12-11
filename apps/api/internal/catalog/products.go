package catalog

import "slices"

// The kinds of product a shop can sell. They are fixed in the code, because
// each one has its own configurator, price rule and checks; a shop only
// chooses which ones it works with.
const (
	FestiveCake = "festive_cake" // bolo confeitado: montado pelo cliente, com 3D
	SimpleCake  = "simple_cake"  // bolo simples, de café da manhã ou da tarde
	SavoryPack  = "savory_pack"  // cento de salgados
	Item        = "item"         // outros produtos de padaria, por unidade
)

// Kind describes a product kind for the panel and for validation.
type Kind struct {
	Key   string `json:"key"`
	Label string `json:"label"`
	About string `json:"about"`
	// Available is false while the kind is still being built: it is listed,
	// but a shop cannot switch it on yet.
	Available bool `json:"available"`
}

// Kinds is the platform's list, in the order the panel shows them.
var Kinds = []Kind{
	{FestiveCake, "Bolo confeitado", "O cliente monta o bolo para festa: tamanho, sabores, cobertura e decoração.", true},
	{SimpleCake, "Bolo simples", "Bolos de café da manhã ou da tarde: sabor, tamanho e cobertura opcional.", false},
	{SavoryPack, "Cento de salgados", "O cliente escolhe quantos centos e a divisão entre os tipos de salgado.", false},
	{Item, "Outros produtos", "Pães, doces e outros itens da prateleira, por unidade.", false},
}

// Products says which kinds the shop sells. A catalogue saved before this
// existed sold only the festive cake, which is what an empty list means.
type Products struct {
	Enabled []string `json:"enabled"`
}

// Sells reports whether the shop works with the kind.
func (p Products) Sells(kind string) bool { return slices.Contains(p.Enabled, kind) }

func kindOf(key string) (Kind, bool) {
	i := slices.IndexFunc(Kinds, func(k Kind) bool { return k.Key == key })
	if i < 0 {
		return Kind{}, false
	}
	return Kinds[i], true
}

// normalize drops repeats, keeps the platform's order and defaults to the
// festive cake. Unknown kinds are kept, so Valid can name them.
func (p *Products) normalize() {
	if len(p.Enabled) == 0 {
		p.Enabled = []string{FestiveCake}
		return
	}
	seen := map[string]bool{}
	ordered := []string{}
	for _, k := range Kinds {
		if slices.Contains(p.Enabled, k.Key) {
			ordered, seen[k.Key] = append(ordered, k.Key), true
		}
	}
	for _, key := range p.Enabled {
		if !seen[key] {
			ordered, seen[key] = append(ordered, key), true
		}
	}
	p.Enabled = ordered
}

func (p Products) check(add func(format string, args ...any)) {
	working := 0
	for _, key := range p.Enabled {
		kind, known := kindOf(key)
		switch {
		case !known:
			add("produto desconhecido: %q", key)
		case !kind.Available:
			add("%s ainda não está disponível", kind.Label)
		default:
			working++
		}
	}
	if working == 0 {
		add("escolha ao menos um produto para vender")
	}
}
