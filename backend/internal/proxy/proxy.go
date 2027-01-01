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
			ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
				// The path only: a query string may carry what should not be logged.
				log.Error("area unavailable", "area", area, "path", r.URL.Path, "error", err)
				unavailable(w)
			},
		}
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
		http.NotFound(w, r)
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
