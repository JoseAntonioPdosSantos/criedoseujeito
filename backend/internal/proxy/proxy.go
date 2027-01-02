// Package proxy puts the four areas behind the one public address (decision
// 0038): the address stays the same, so cookies, the protection against forged
// requests and the content policy work as they did with a single program.
package proxy

import (
	"context"
	"log/slog"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
	"time"
)

// Areas are the programs behind the proxy.
var Areas = []string{"usuario", "loja", "painel", "admin"}

// under says whether path is prefix or something below it.
func under(path, prefix string) bool {
	return path == prefix || strings.HasPrefix(path, prefix+"/")
}

// Area is the program that answers a path, or "" when none does.
func Area(path string) string {
	switch {
	case under(path, "/api/v1/admin"), under(path, "/admin"):
		return "admin"
	case under(path, "/api/v1/shop"), under(path, "/api/v1/import"), under(path, "/api/v1/public/signup"),
		under(path, "/api/v1/public/branding"), under(path, "/api/v1/public/billing"), under(path, "/painel"), path == "/cadastro",
		// The supplier's portal (decision 0073) and the developers' pages (decision 0075).
		under(path, "/fornecedor"), under(path, "/desenvolvedores"), path == "/login",
		// Assistants (decision 0066): the protocol, its authorization and their descriptions.
		under(path, "/mcp"), under(path, "/oauth"), under(path, "/.well-known/oauth-protected-resource"), path == "/.well-known/oauth-authorization-server",
		path == "/termos", path == "/privacidade":
		return "painel"
	// The search between shops and, under it, the review of a quote (decision 0067).
	case under(path, "/api/v1/public/shops"), under(path, "/api/v1/public/discover"), under(path, "/encontre"):
		return "loja"
	case under(path, "/api/v1/account"), under(path, "/api/v1/public"), path == "/conta":
		return "usuario"
	}
	if rest, ok := strings.CutPrefix(path, "/assets/"); ok {
		area, _, _ := strings.Cut(rest, "/")
		for _, a := range Areas {
			if a == area {
				return a
			}
		}
		return ""
	}
	// What is left are the shops' own addresses: /{slug} and /{slug}/a.
	parts := strings.Split(strings.TrimPrefix(path, "/"), "/")
	switch {
	case parts[0] == "" || parts[0] == "api":
		return ""
	case len(parts) == 1:
		return "loja"
	case len(parts) == 2 && parts[1] == "a":
		return "usuario"
	}
	return ""
}

// sessions are the logins that have a screen of their own, in the order they are tried at the root. The cookie
// only says whom to ask: the area that owns it says whether the session is still good. The supplier's portal has no
// such question and shows its own sign in when the session is over.
var sessions = []struct{ cookie, area, check, screen string }{
	{"__Host-mc_shop", "painel", "/api/v1/shop/me", "/painel"},
	{"__Host-mc_admin", "admin", "/api/v1/admin/me", "/admin"},
	{"__Host-mc_account", "usuario", "/api/v1/account/me", "/conta"},
	{"__Host-mc_supplier", "", "", "/fornecedor"},
}

// navigation says whether a person's browser is opening an address. Scripts, files and programs that ask for
// something that is not there keep getting the plain answer.
func navigation(r *http.Request) bool {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		return false
	}
	for _, prefix := range []string{"/api", "/assets", "/mcp", "/.well-known"} {
		if under(r.URL.Path, prefix) {
			return false
		}
	}
	return strings.Contains(r.Header.Get("Accept"), "text/html")
}

// redirect sends to another address of this one. It is never kept: where to go depends on who asks.
func redirect(w http.ResponseWriter, r *http.Request, to string) {
	w.Header().Set("Cache-Control", "no-store")
	http.Redirect(w, r, to, http.StatusFound)
}

// New builds the public handler. socket says where each area listens.
func New(socket func(area string) string, log *slog.Logger, clientHeader string) http.Handler {
	areas := map[string]http.Handler{}
	health := map[string]*http.Client{}
	for _, area := range Areas {
		path := socket(area)
		transport := &http.Transport{
			DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
				return (&net.Dialer{}).DialContext(ctx, "unix", path)
			},
			// What the area compressed is passed on as it is.
			DisableCompression:  true,
			MaxIdleConnsPerHost: 32,
			IdleConnTimeout:     30 * time.Second,
		}
		health[area] = &http.Client{Transport: transport, Timeout: 3 * time.Second}
		target := &url.URL{Scheme: "http", Host: area}
		areas[area] = &httputil.ReverseProxy{
			Transport: transport,
			Rewrite: func(pr *httputil.ProxyRequest) {
				pr.SetURL(target)
				// The check against forged requests compares the Origin with the Host.
				pr.Out.Host = pr.In.Host
				// The address the limits count. What the browser sent is replaced.
				pr.Out.Header.Set("X-Real-IP", caller(pr.In, clientHeader))
			},
			// An address with no route in the area goes to the root. What the system itself says is not found has
			// a body of its own and is left as it is: only the router answers in plain text.
			ModifyResponse: func(res *http.Response) error {
				if res.StatusCode != http.StatusNotFound || !navigation(res.Request) ||
					!strings.HasPrefix(res.Header.Get("Content-Type"), "text/plain") {
					return nil
				}
				_ = res.Body.Close()
				res.StatusCode, res.Status = http.StatusFound, "302 Found"
				res.Header = http.Header{"Location": {"/"}, "Cache-Control": {"no-store"}}
				res.Body, res.ContentLength = http.NoBody, 0
				return nil
			},
			ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
				// The path only: a query string may carry what should not be logged.
				log.Error("area unavailable", "area", area, "path", r.URL.Path, "error", err)
				unavailable(w)
			},
		}
	}
	// signedIn asks an area whether the cookies of this request are a session that still holds.
	signedIn := func(r *http.Request, area, path string) bool {
		req, err := http.NewRequestWithContext(r.Context(), http.MethodGet, "http://"+area+path, nil)
		if err != nil {
			return false
		}
		req.Host = r.Host
		req.Header.Set("Cookie", strings.Join(r.Header.Values("Cookie"), "; "))
		req.Header.Set("X-Real-IP", caller(r, clientHeader))
		res, err := health[area].Do(req)
		if err != nil {
			log.Error("area unavailable", "area", area, "path", path, "error", err)
			return false
		}
		_ = res.Body.Close()
		return res.StatusCode == http.StatusOK
	}
	// home is the first screen of whoever is asking, or the sign in.
	home := func(r *http.Request) string {
		for _, s := range sessions {
			if _, err := r.Cookie(s.cookie); err != nil {
				continue
			}
			if s.area == "" || signedIn(r, s.area, s.check) {
				return s.screen
			}
		}
		return "/login"
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/healthz":
			w.WriteHeader(http.StatusNoContent)
			return
		case "/readyz":
			// Ready when every area is.
			for _, area := range Areas {
				res, err := health[area].Get("http://" + area + "/readyz")
				if err != nil {
					unavailable(w)
					return
				}
				_ = res.Body.Close()
				if res.StatusCode >= 300 {
					unavailable(w)
					return
				}
			}
			w.WriteHeader(http.StatusNoContent)
			return
		}
		if next := areas[Area(r.URL.Path)]; next != nil {
			next.ServeHTTP(w, r)
			return
		}
		switch {
		case !navigation(r):
			http.NotFound(w, r)
		case r.URL.Path == "/":
			redirect(w, r, home(r))
		default:
			redirect(w, r, "/")
		}
	})
}

func unavailable(w http.ResponseWriter) {
	h := w.Header()
	h.Set("Content-Type", "application/problem+json")
	h.Set("Cache-Control", "no-store")
	h.Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(http.StatusServiceUnavailable)
	_, _ = w.Write([]byte(`{"type":"about:blank","title":"Indisponível no momento. Tente de novo em instantes.","status":503,"code":"UNAVAILABLE"}`))
}

// caller is the address the limits count: the one of the connection. When something on this machine or its
// private network stands in front, every connection is its own, and the header it writes says who is calling; of
// a list, only the last entry was written by it. From any other address the header is not believed.
func caller(r *http.Request, header string) string {
	peer, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		peer = r.RemoteAddr
	}
	if from := net.ParseIP(peer); header == "" || from == nil || !from.IsLoopback() && !from.IsPrivate() {
		return peer
	}
	values := r.Header.Values(header)
	if len(values) == 0 {
		return peer
	}
	list := strings.Split(values[len(values)-1], ",")
	if ip := net.ParseIP(strings.TrimSpace(list[len(list)-1])); ip != nil {
		return ip.String()
	}
	return peer
}
