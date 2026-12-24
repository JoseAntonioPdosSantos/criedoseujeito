package trust

import (
	"reflect"
	"testing"
)

func scenario(t *testing.T, id string) Assessment {
	t.Helper()
	for _, s := range Scenarios() {
		if s.ID == id {
			return Assess(s.Input)
		}
	}
	t.Fatalf("no scenario %s", id)
	return Assessment{}
}

func TestScenarios(t *testing.T) {
	for _, id := range []string{"pj-nova", "pf-sem-historico", "mei-pouco-volume", "cnae-secundario", "cnae-divergente", "provedor-fora", "externas-sem-evidencia", "consolidada", "inativa", "sazonal", "varias-lojas"} {
		if a := scenario(t, id); a.Band != Normal || a.Corroborated != 0 {
			t.Errorf("%s: %s %d %v", id, a.Band, a.Risk, a.Concerns)
		}
	}
	if a := scenario(t, "conta-comprometida"); a.Band == Normal || a.Trust < 40 {
		t.Errorf("a good history does not undo a compromised account: %+v", a)
	}
	if a := scenario(t, "artificial"); a.Band != Priority && a.Band != Review || a.Trust > 50 {
		t.Errorf("artificial: %+v", a)
	}
	if a := scenario(t, "nao-entregas"); a.Band != Review && a.Band != Priority {
		t.Errorf("not delivered: %+v", a)
	}
	if a := scenario(t, "externas-sem-evidencia"); a.Trust != scenario(t, "inativa").Trust+5 {
		t.Errorf("external reviews are capped: %d", a.Trust)
	}
}

func TestLimitsAndIndependence(t *testing.T) {
	all := Input{Kind: "PJ", CompanyAgeDays: 1, RegistryStatus: "BAIXADA", Compatibility: "DIVERGENTE", EligibleOrders: 1 << 20,
		ConfirmedDeliveries: 1 << 20, DistinctConsumers: 1 << 20, OpenComplaints: 100, NotReceivedReports: 1 << 20, ManipulationProved: 100,
		IdentityConflict: true, AccountCompromise: true, ReviewBurst: true, OrderBurstWithComplaints: true, AbruptChange: true}
	a := Assess(all)
	if a.Risk != 100 || a.Trust < 0 || a.Trust > 100 {
		t.Fatalf("limits: %d %d", a.Trust, a.Risk)
	}
	if e := Assess(Input{CompanyAgeDays: -1}); e.Risk != 0 || e.Band != Normal || e.Profile != "NOVA" {
		t.Fatalf("nothing known is not against anyone: %+v", e)
	}
	// Many orders of one person are not many people's word.
	one := Assess(Input{EligibleOrders: 100, ConfirmedDeliveries: 100, DistinctConsumers: 1, RecurringConsumers: 1})
	if one.Trust > 5 {
		t.Fatalf("one consumer gave %d", one.Trust)
	}
	if c := (Input{EligibleOrders: 2, ConfirmedDeliveries: 9, DistinctConsumers: 9}).Clamp(); c.ConfirmedDeliveries != 2 || c.DistinctConsumers != 2 {
		t.Fatal("clamp")
	}
	if !reflect.DeepEqual(Assess(all), Assess(all)) {
		t.Fatal("not reproducible")
	}
}
