package mcpauth

import (
	"net/url"
	"testing"
)

// Whatever address an application asks for, a code only goes where one was registered: same scheme, host and path.
func FuzzAllowsRedirect(f *testing.F) {
	for _, s := range []string{"http://127.0.0.1:9/callback", "https://app.example/volta", "http://localhost/callback#x",
		"https://app.example@evil.example/volta", "https://app.example.evil/volta", "//evil", "http://127.0.0.1\\@evil/callback"} {
		f.Add(s)
	}
	client := Client{RedirectURIs: []string{"https://app.example/volta", "http://127.0.0.1/callback"}}
	f.Fuzz(func(t *testing.T, uri string) {
		if !client.AllowsRedirect(uri) {
			return
		}
		u, err := url.Parse(uri)
		if err != nil || u.User != nil || u.Fragment != "" {
			t.Fatalf("accepted %q", uri)
		}
		https := u.Scheme == "https" && u.Host == "app.example" && u.Path == "/volta"
		local := u.Scheme == "http" && u.Hostname() == "127.0.0.1" && u.Path == "/callback"
		if !https && !local {
			t.Fatalf("accepted %q", uri)
		}
	})
}
