// Package web serves the provisional screens: the shop's panel (WhatsApp, menu
// and links) and the page behind a customer's link. The Next.js app replaces
// them later.
package web

import (
	"embed"
	"net/http"
)

//go:embed assets
var assets embed.FS

// Register adds the pages to the mux.
func Register(mux *http.ServeMux) {
	page := func(file, contentType string) http.HandlerFunc {
		body, err := assets.ReadFile("assets/" + file)
		if err != nil {
			panic(err)
		}
		return func(w http.ResponseWriter, _ *http.Request) {
			h := w.Header()
			h.Set("Content-Type", contentType+"; charset=utf-8")
			h.Set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
			h.Set("Referrer-Policy", "no-referrer")
			h.Set("X-Robots-Tag", "noindex, nofollow")
			_, _ = w.Write(body)
		}
	}
	mux.HandleFunc("GET /painel", page("painel.html", "text/html"))
	mux.HandleFunc("GET /painel/catalogo", page("catalogo.html", "text/html"))
	mux.HandleFunc("GET /assets/catalogo.js", page("catalogo.js", "text/javascript"))
	mux.HandleFunc("GET /{slug}/a", page("link.html", "text/html"))
	mux.HandleFunc("GET /assets/painel.js", page("painel.js", "text/javascript"))
	mux.HandleFunc("GET /assets/bolo.js", page("bolo.js", "text/javascript"))
	mux.HandleFunc("GET /assets/link.js", page("link.js", "text/javascript"))
	mux.HandleFunc("GET /assets/app.css", page("app.css", "text/css"))
}
