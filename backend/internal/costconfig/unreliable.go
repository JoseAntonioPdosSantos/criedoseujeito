package costconfig

import (
	"slices"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

// UnreliableV1 says why a cost kept by the first calculation cannot be shown for a product, or "". Those records
// are never rewritten: the order keeps what was worked out, and no margin is told from it. Costs worked out now
// do not have these errors (see the REG tests).
func UnreliableV1(t product.Type, rules map[string]costing.Consumption) string {
	if soldByLot(t) {
		return "custo antigo de produto vendido por quantidade (como o cento), gravado com a multiplicação em dobro"
	}
	if sizesVary(t) && slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool {
		_, ok := rules[a.ID]
		return a.Active && a.Interaction != product.Size && !ok
	}) {
		return "custo antigo de produto com tamanhos, gravado sem saber quanto muda em cada um"
	}
	return ""
}
