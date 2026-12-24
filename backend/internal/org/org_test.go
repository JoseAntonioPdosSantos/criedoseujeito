package org

import "testing"

func TestDiscount(t *testing.T) {
	tiers := []Tier{{MinShops: 5, Percent: 15}, {MinShops: 2, Percent: 10}}
	for _, c := range []struct {
		shops   int
		total   int64
		percent int
		off     int64
	}{{1, 4990, 0, 0}, {2, 9980, 10, 998}, {4, 19961, 10, 1996}, {5, 24950, 15, 3742}} {
		if p, d := Discount(tiers, c.shops, c.total); p != c.percent || d != c.off {
			t.Errorf("%d shops of %d: %d%% %d", c.shops, c.total, p, d)
		}
	}
	if p, d := Discount(nil, 9, 1000); p != 0 || d != 0 {
		t.Errorf("no policy: %d %d", p, d)
	}
}

func TestNewShopCheck(t *testing.T) {
	ok := NewShop{Key: "chave-123", Kind: "PJ", CNPJ: "12.ABC.345/01DE-35", ShopName: "  Doces   da Ana ", Unit: " Centro "}
	if err := ok.Check(); err != nil || ok.CNPJ != "12ABC34501DE35" || ok.ShopName != "Doces da Ana" || ok.Unit != "Centro" {
		t.Fatalf("alphanumeric CNPJ: %+v %v", ok, err)
	}
	for name, bad := range map[string]NewShop{
		"no key":     {ShopName: "Loja"},
		"blank name": {Key: "chave-123", ShopName: "  . "},
		"wrong kind": {Key: "chave-123", ShopName: "Loja", Kind: "MEI"},
		"wrong cnpj": {Key: "chave-123", ShopName: "Loja", CNPJ: "11222333000100"},
		"cpf":        {Key: "chave-123", ShopName: "Loja", CNPJ: "52998224725"},
		"bad slug":   {Key: "chave-123", ShopName: "Loja", Slug: "Com Espaço"},
	} {
		if err := bad.Check(); err == nil {
			t.Errorf("%s accepted", name)
		}
	}
}
