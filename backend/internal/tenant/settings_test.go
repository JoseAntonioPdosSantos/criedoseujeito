package tenant

import "testing"

func TestNormalizeInstagram(t *testing.T) {
	for in, want := range map[string]string{
		"": "", "primeiro.pedaco": "primeiro.pedaco", "@primeiro_pedaco": "primeiro_pedaco",
		"https://www.instagram.com/primeiro.pedaco/?hl=pt": "primeiro.pedaco",
		"instagram.com/primeiro.pedaco":                    "primeiro.pedaco",
	} {
		if got, err := NormalizeInstagram(in); err != nil || got != want {
			t.Errorf("NormalizeInstagram(%q) = %q, %v", in, got, err)
		}
	}
	for _, in := range []string{
		"https://exemplo.com/loja", "https://instagram.com.evil.test/x", "https://instagram.com@evil.test/x",
		"https://evil.test@instagram.com/x", "javascript://instagram.com/x", "instagram.com/p/abc",
		"instagram.com/reel", "nome com espaço", "..",
	} {
		if got, err := NormalizeInstagram(in); err == nil {
			t.Errorf("NormalizeInstagram(%q) accepted as %q", in, got)
		}
	}
}

func TestNormalizeWhatsapp(t *testing.T) {
	for in, want := range map[string]string{
		"": "", "(81) 91234-5678": "+5581912345678", "81 3456-7890": "+558134567890",
		"+55 81 91234-5678": "+5581912345678", "+1 415 555 2671": "+14155552671",
	} {
		if got, err := NormalizeWhatsapp(in); err != nil || got != want {
			t.Errorf("NormalizeWhatsapp(%q) = %q, %v", in, got, err)
		}
	}
	for _, in := range []string{"123", "abc", "81 91234-5678 ramal 2", "0000000000000000"} {
		if got, err := NormalizeWhatsapp(in); err == nil {
			t.Errorf("NormalizeWhatsapp(%q) accepted as %q", in, got)
		}
	}
}
