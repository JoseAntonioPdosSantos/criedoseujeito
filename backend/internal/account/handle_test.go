package account

import "testing"

func TestParseHandle(t *testing.T) {
	for typed, want := range map[string]string{
		"ana": "ana", "@Ana.Silva": "ana.silva", "  maria_2 ": "maria_2", "a1234567890123456789": "a1234567890123456789",
	} {
		if got, err := ParseHandle(typed); err != nil || got != want {
			t.Errorf("ParseHandle(%q) = %q, %v; want %q", typed, got, err, want)
		}
	}
	for _, typed := range []string{
		"", "an", "a12345678901234567890", "1ana", ".ana", "ana.", "an..a", "an._a", "ana silva", "ana-silva", "@@ana",
		"аna",       // a Cyrillic a
		"\u212Aate", // the Kelvin sign lowers into an ASCII k
		"ａｎａ", "joão", "ana\x00",
	} {
		if got, err := ParseHandle(typed); err == nil {
			t.Errorf("ParseHandle(%q) = %q, want a refusal", typed, got)
		}
	}
}

func TestHandlesThatReadAlikeShareAKey(t *testing.T) {
	for _, pair := range [][2]string{
		{"ana.silva", "anasilva"}, {"ana_silva", "ana.silva"}, {"bolo", "b0l0"}, {"lila", "1i1a"}, {"carmo", "carrno"},
		{"wanda", "vvanda"}, {"maria", "rnaria"},
	} {
		if HandleKey(pair[0]) != HandleKey(pair[1]) {
			t.Errorf("%q and %q have different keys: %q, %q", pair[0], pair[1], HandleKey(pair[0]), HandleKey(pair[1]))
		}
	}
	if HandleKey("ana") == HandleKey("anna") {
		t.Error("different names share a key")
	}
	for _, name := range []string{"admin", "adm1n", "suporte", "sup.orte", "criedoseujeito", "cr1edoseujeit0.of"} {
		h, err := ParseHandle(name)
		if err != nil || !reservedKey(HandleKey(h)) {
			t.Errorf("%q is not reserved (%v)", name, err)
		}
	}
}
