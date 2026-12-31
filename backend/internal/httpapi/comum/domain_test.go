package comum

import "testing"

func TestShopDomain(t *testing.T) {
	for _, c := range []struct{ configured, public, want string }{
		{"criedoseujeito.com.br", "https://abc.trycloudflare.com", "criedoseujeito.com.br"},
		{"https://criedoseujeito.com.br/", "", "criedoseujeito.com.br"},
		{"", "https://criedoseujeito.com.br", "criedoseujeito.com.br"},
		{"", "https://hour-gay.trycloudflare.com", ""},
		{"", "http://127.0.0.1:8091", ""},
		{"", "http://192.168.0.10:8091", ""},
		{"", "http://localhost:8090", ""},
		{"", "", ""},
	} {
		if got := shopDomain(c.configured, c.public); got != c.want {
			t.Errorf("shopDomain(%q, %q) = %q, want %q", c.configured, c.public, got, c.want)
		}
	}
}
