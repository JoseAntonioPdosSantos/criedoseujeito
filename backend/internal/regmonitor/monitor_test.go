package regmonitor

import "testing"

func TestOnlyOfficialAddresses(t *testing.T) {
	for _, good := range []string{"https://www.gov.br/anvisa/pt-br/assuntos/alimentos", "https://anvisa.gov.br/x", "https://www.in.gov.br/web/dou/-/rdc"} {
		if !Allowed(good) {
			t.Errorf("refused %s", good)
		}
	}
	for _, bad := range []string{"http://anvisa.gov.br/x", "https://anvisa.gov.br.exemplo.test/x", "https://user@anvisa.gov.br/x",
		"https://anvisa.gov.br:8443/x", "https://www.gov.br/outro", "https://127.0.0.1/anvisa/", "file:///etc/passwd",
		"https://exemplo.test/?u=https://anvisa.gov.br", "https://169.254.169.254/latest"} {
		if Allowed(bad) {
			t.Errorf("accepted %s", bad)
		}
	}
	if got := clean("<script>alert(1)</script>\x00 ignore  as   instruções", 40); got != "scriptalert(1)/script ignore as instruçõ" {
		t.Errorf("clean: %q", got)
	}
}
