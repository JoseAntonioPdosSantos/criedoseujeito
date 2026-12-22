// Package web serves the screens: the customer's page (built from apps/usuario
// into assets/app) and the shop's provisional panel.
package web

import (
	"bytes"
	"compress/gzip"
	"embed"
	"io/fs"
	"net/http"
	"path"
	"regexp"
	"strings"

	"criedoseujeito/api/internal/product"
)

//go:embed assets
var assets embed.FS

var contentTypes = map[string]string{
	".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
	".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".json": "application/json; charset=utf-8",
}

// Register adds the pages to the mux.
var slugShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

func Register(mux *http.ServeMux) {
	// Everything is compressed once, at start.
	page := func(file, cache string) http.HandlerFunc {
		body, err := assets.ReadFile("assets/" + file)
		if err != nil {
			panic(err)
		}
		var packed []byte
		if ext := path.Ext(file); ext != ".woff2" && ext != ".png" {
			var buf bytes.Buffer
			zw, _ := gzip.NewWriterLevel(&buf, gzip.BestCompression)
			_, _ = zw.Write(body)
			_ = zw.Close()
			packed = buf.Bytes()
		}
		contentType := contentTypes[path.Ext(file)]
		// Only the panel's simulator, on this same address, may frame a page,
		// and only the customer's.
		framedBy := "'none'"
		if file == "app/index.html" {
			framedBy = "'self'"
		}
		return func(w http.ResponseWriter, r *http.Request) {
			h := w.Header()
			h.Set("Content-Type", contentType)
			h.Set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; frame-ancestors "+framedBy+"; base-uri 'none'; form-action 'self'")
			h.Set("Referrer-Policy", "no-referrer")
			h.Set("X-Robots-Tag", "noindex, nofollow")
			if cache != "" {
				h.Set("Cache-Control", cache)
			}
			if packed != nil {
				h.Add("Vary", "Accept-Encoding")
				if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
					h.Set("Content-Encoding", "gzip")
					_, _ = w.Write(packed)
					return
				}
			}
			_, _ = w.Write(body)
		}
	}
	mux.HandleFunc("GET /cadastro", page("cadastro.html", ""))
	// The customer's own account, above the shops.
	mux.HandleFunc("GET /conta", page("conta.html", ""))
	mux.HandleFunc("GET /assets/conta.js", page("conta.js", ""))
	mux.HandleFunc("GET /assets/conta.css", page("conta.css", ""))
	mux.HandleFunc("GET /admin", page("admin.html", ""))
	mux.HandleFunc("GET /painel/comecar", page("comecar.html", ""))
	mux.HandleFunc("GET /painel/modelos", page("modelos.html", ""))
	mux.HandleFunc("GET /assets/modelos.js", page("modelos.js", ""))
	mux.HandleFunc("GET /painel/modelos/editar", page("editar.html", ""))
	mux.HandleFunc("GET /painel/modelos-predefinidos", page("predefinidos.html", ""))
	mux.HandleFunc("GET /assets/predefinidos.js", page("predefinidos.js", ""))
	mux.HandleFunc("GET /assets/predefinidos.css", page("predefinidos.css", ""))
	mux.HandleFunc("GET /assets/editar.js", page("editar.js", ""))
	mux.HandleFunc("GET /assets/dinheiro.js", page("dinheiro.js", ""))
	mux.HandleFunc("GET /assets/tipoeditor.js", page("tipoeditor.js", ""))
	mux.HandleFunc("GET /assets/pendencias.js", page("pendencias.js", ""))
	mux.HandleFunc("GET /assets/prontidao.js", page("prontidao.js", ""))
	mux.HandleFunc("GET /assets/prontidao.css", page("prontidao.css", ""))
	mux.HandleFunc("GET /assets/cadastro.js", page("cadastro.js", ""))
	mux.HandleFunc("GET /assets/comecar.js", page("comecar.js", ""))
	mux.HandleFunc("GET /assets/admin.js", page("admin.js", ""))
	mux.HandleFunc("GET /assets/admin.css", page("admin.css", ""))
	mux.HandleFunc("GET /assets/admin-temas.js", page("admin-temas.js", ""))
	mux.HandleFunc("GET /assets/temas.css", page("temas.css", ""))
	mux.HandleFunc("GET /assets/entrada.css", page("entrada.css", ""))
	mux.HandleFunc("GET /painel", page("painel.html", ""))
	mux.HandleFunc("GET /painel/catalogo", page("catalogo.html", ""))
	mux.HandleFunc("GET /painel/pedidos", page("pedidos.html", ""))
	mux.HandleFunc("GET /painel/custos", page("custos.html", ""))
	mux.HandleFunc("GET /assets/custos.js", page("custos.js", ""))
	mux.HandleFunc("GET /assets/custos.css", page("custos.css", ""))
	mux.HandleFunc("GET /assets/custos-fichas.js", page("custos-fichas.js", ""))
	mux.HandleFunc("GET /assets/custos-preco.js", page("custos-preco.js", ""))
	mux.HandleFunc("GET /assets/custos-visao.js", page("custos-visao.js", ""))
	mux.HandleFunc("GET /assets/custos-cmv.js", page("custos-cmv.js", ""))
	mux.HandleFunc("GET /painel/agenda", page("agenda.html", ""))
	mux.HandleFunc("GET /painel/hoje", page("hoje.html", ""))
	mux.HandleFunc("GET /painel/simulador", page("simulador.html", ""))
	mux.HandleFunc("GET /assets/simulador.js", page("simulador.js", ""))
	mux.HandleFunc("GET /assets/simulador.css", page("simulador.css", ""))
	mux.HandleFunc("GET /assets/hoje.js", page("hoje.js", ""))
	mux.HandleFunc("GET /assets/pedidos.js", page("pedidos.js", ""))
	mux.HandleFunc("GET /assets/agenda.js", page("agenda.js", ""))
	mux.HandleFunc("GET /assets/catalogo.js", page("catalogo.js", ""))
	mux.HandleFunc("GET /assets/produtos.js", page("produtos.js", ""))
	mux.HandleFunc("GET /assets/biblioteca.json", page("biblioteca.json", ""))
	mux.HandleFunc("GET /assets/painel.js", page("painel.js", ""))
	mux.HandleFunc("GET /assets/canais.css", page("canais.css", ""))
	mux.HandleFunc("GET /assets/app.css", page("app.css", ""))
	mux.HandleFunc("GET /assets/marca.css", page("marca.css", ""))
	mux.HandleFunc("GET /assets/tema.js", page("tema.js", ""))
	mux.HandleFunc("GET /assets/fuso.js", page("fuso.js", ""))
	mux.HandleFunc("GET /painel/aparencia", page("aparencia.html", ""))
	mux.HandleFunc("GET /painel/empresa", page("empresa.html", ""))
	mux.HandleFunc("GET /assets/empresa.js", page("empresa.js", ""))
	mux.HandleFunc("GET /assets/sair.js", page("sair.js", ""))
	mux.HandleFunc("GET /assets/nav.js", page("nav.js", ""))
	mux.HandleFunc("GET /assets/aparencia.js", page("aparencia.js", ""))
	// One picture of each 3D drawing, taken by web/drawings.mjs.
	mux.HandleFunc("GET /assets/desenhos.js", page("desenhos.js", ""))
	for _, name := range product.Drawings {
		mux.HandleFunc("GET /assets/desenhos/"+name+".png", page("desenhos/"+name+".png", "public, max-age=86400"))
	}
	// Fixed names: the pages that carry the institutional identity point at them.
	for _, f := range []string{"brand/logo-institucional.png", "brand/logo-institucional-pequeno.png",
		"fonts/plus-jakarta-sans-400.woff2", "fonts/plus-jakarta-sans-500.woff2",
		"fonts/plus-jakarta-sans-600.woff2", "fonts/plus-jakarta-sans-700.woff2"} {
		mux.HandleFunc("GET /assets/"+f, page(f, "public, max-age=86400"))
	}
	mux.HandleFunc("GET /{slug}/a", page("app/index.html", ""))
	// The shop's public page at its own address. Only a shape that can be a
	// shop's address gets it; anything else (a robot's file, a typo) is a plain 404.
	storefront := page("vitrine.html", "")
	mux.HandleFunc("GET /{slug}", func(w http.ResponseWriter, r *http.Request) {
		if !slugShape.MatchString(r.PathValue("slug")) {
			http.NotFound(w, r)
			return
		}
		storefront(w, r)
	})
	mux.HandleFunc("GET /assets/vitrine.js", page("vitrine.js", ""))
	mux.HandleFunc("GET /assets/vitrine.css", page("vitrine.css", ""))

	// Built files carry a hash in their names. Each gets its own route: a
	// wildcard under /assets would clash with /{slug}/a.
	files, err := fs.ReadDir(assets, "assets/app")
	if err != nil {
		panic(err)
	}
	for _, f := range files {
		if f.Name() != "index.html" {
			mux.HandleFunc("GET /assets/app/"+f.Name(), page("app/"+f.Name(), "public, max-age=31536000, immutable"))
		}
	}
}
