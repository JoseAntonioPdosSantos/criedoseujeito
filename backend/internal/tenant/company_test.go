package tenant

import (
	"strings"
	"testing"
)

func TestDocuments(t *testing.T) {
	for in, want := range map[string]string{
		"529.982.247-25": "52998224725", "52998224725": "52998224725",
		"11.222.333/0001-81": "11222333000181",
		"12.ABC.345/01DE-35": "12ABC34501DE35", "12abc34501de35": "12ABC34501DE35", // the alphanumeric CNPJ
		"": "", "  ": "",
	} {
		got, err := NormalizeDocument(in)
		if err != nil || got != want {
			t.Errorf("NormalizeDocument(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
	for _, bad := range []string{
		"529.982.247-26", "111.111.111-11", "123", "11.222.333/0001-82", "00000000000000", "12.ABC.345/01DE-36",
		"12.ABC.345/01DE-3A", "5299822472A", "abc", "529.982.247-25; drop table", "12345678901234567890",
	} {
		if got, err := NormalizeDocument(bad); err == nil {
			t.Errorf("accepted %q as %q", bad, got)
		}
	}
}

func TestCompanyFields(t *testing.T) {
	ok := Company{LegalName: " Ana Doces ", ContactEmail: "ANA@Exemplo.test", ContactPhone: "(67) 3321-1234", AddressZip: "79002-000",
		AddressStreet: "Rua 14 de Julho", AddressNumber: "100", AddressDistrict: "Centro", City: "Campo Grande", AddressState: "ms", AddressPublic: true}
	got, err := NormalizeCompany(ok)
	if err != nil || got.LegalName != "Ana Doces" || got.ContactEmail != "ana@exemplo.test" || got.ContactPhone != "+556733211234" ||
		got.AddressZip != "79002000" || got.AddressState != "MS" {
		t.Fatalf("normalized: %+v, %v", got, err)
	}
	if line := got.FormatAddress(); line != "Rua 14 de Julho, 100 - Centro, Campo Grande/MS" {
		t.Errorf("address line: %q", line)
	}
	for name, mutate := range map[string]func(*Company){
		"email":       func(c *Company) { c.ContactEmail = "sem-arroba" },
		"phone":       func(c *Company) { c.ContactPhone = "abc" },
		"zip":         func(c *Company) { c.AddressZip = "123" },
		"state":       func(c *Company) { c.AddressState = "XX" },
		"long name":   func(c *Company) { c.LegalName = strings.Repeat("a", 121) },
		"nul":         func(c *Company) { c.AddressStreet = "Rua\x00" },
		"newline":     func(c *Company) { c.AddressDistrict = "a\nb" },
		"public bare": func(c *Company) { c.AddressStreet = ""; c.AddressPublic = true },
	} {
		c := ok
		mutate(&c)
		if _, err := NormalizeCompany(c); err == nil {
			t.Errorf("%s accepted", name)
		}
	}
	if line := (Company{}).FormatAddress(); line != "" {
		t.Errorf("empty address: %q", line)
	}
}
