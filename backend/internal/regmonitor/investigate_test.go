package regmonitor

import (
	"slices"
	"testing"
)

// Synthetic texts only.
func TestTheRulesPointAndDoNotConclude(t *testing.T) {
	kind := kindOf("[TESTE] Consulta Pública sobre ovos", "revoga nada", 1)
	f, priority, reasons := study(kind, 1, "[TESTE] Consulta Pública sobre ovos", "Prazo até 01/02/2027.", "")
	if kind != "CONSULTATION" || priority != "MEDIUM" || len(f.Added) != 0 || !slices.Equal(f.Dates, []string{"01/02/2027"}) {
		t.Errorf("consultation: %s %s %+v", kind, priority, f)
	}
	if !slices.ContainsFunc(reasons, func(r string) bool { return r == "Fala em consulta pública: não é, por si, obrigação nova." }) {
		t.Errorf("reasons: %v", reasons)
	}
	f, priority, _ = study("CHANGED", 2, "[TESTE] Norma", "Fica igual. Declarar leite.", "Fica igual. Declarar soja.")
	if priority != "HIGH" || !slices.Equal(f.Added, []string{"Declarar leite."}) || !slices.Equal(f.Removed, []string{"Declarar soja."}) ||
		!slices.Contains(f.Allergens, "leite") {
		t.Errorf("changed: %s %+v", priority, f)
	}
	if _, priority, reasons = study("NEW", 1, "[TESTE] Aviso", "Nada em especial.", ""); priority != "LOW" || len(reasons) != 1 {
		t.Errorf("plain: %s %v", priority, reasons)
	}
}
