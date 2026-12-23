// Package web serves the screens: the customer's page (built from apps/usuario
// into assets/app) and the other areas' pages. Each area has its pages, and its
// supporting files under /assets/{area}/, so the proxy knows whose they are.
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
	"sync"

	"criedoseujeito/api/internal/product"
)

//go:embed assets
var assets embed.FS

var contentTypes = map[string]string{
	".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
	".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".json": "application/json; charset=utf-8",
}

// Areas are the four parts of the system that have screens (decision 0038).
var Areas = []string{"usuario", "loja", "painel", "admin"}

var slugShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// assetRef is a reference to a supporting file, at the start of a text: the
// addresses of the API that have "/assets/" in the middle are not one.
var assetRef = regexp.MustCompile("([\"'`(])/assets/")

// pages are each area's addresses and the file that answers them.
var pages = map[string]map[string]string{
	"usuario": {"/conta": "conta.html", "/{slug}/a": "app/index.html"},
	"loja":    {"/{slug}": "vitrine.html"},
	"painel": {
		"/cadastro": "cadastro.html", "/painel": "painel.html", "/painel/agenda": "agenda.html",
		"/painel/aparencia": "aparencia.html", "/painel/catalogo": "catalogo.html", "/painel/comecar": "comecar.html",
		"/painel/custos": "custos.html", "/painel/empresa": "empresa.html", "/painel/hoje": "hoje.html",
		"/painel/modelos": "modelos.html", "/painel/modelos/editar": "editar.html",
		"/painel/modelos-predefinidos": "predefinidos.html", "/painel/pedidos": "pedidos.html",
		"/painel/simulador": "simulador.html",
	},
	"admin": {"/admin": "admin.html"},
}

// Register adds the pages and supporting files of the given areas to the mux.
func Register(mux *http.ServeMux, areas ...string) {
	page := func(area, file, cache string) http.HandlerFunc {
		raw, err := assets.ReadFile("assets/" + file)
		if err != nil {
			panic(err)
		}
		// Prepared once, when first asked for.
		ext := path.Ext(file)
		body := sync.OnceValue(func() []byte {
			if ext == ".html" || ext == ".js" || ext == ".css" {
				return assetRef.ReplaceAll(raw, []byte("${1}/assets/"+area+"/"))
			}
			return raw
		})
		// Pictures and fonts already are compressed.
		var packed func() []byte
		if ext != ".woff2" && ext != ".png" {
			packed = sync.OnceValue(func() []byte {
				var buf bytes.Buffer
				zw, _ := gzip.NewWriterLevel(&buf, gzip.BestCompression)
				_, _ = zw.Write(body())
				_ = zw.Close()
				return buf.Bytes()
			})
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
					_, _ = w.Write(packed())
					return
				}
			}
			_, _ = w.Write(body())
		}
	}
	// Every file that is not a page, listed once. Each gets its own route: a
	// wildcard under /assets would clash with /{slug}/a.
	var files []string
	err := fs.WalkDir(assets, "assets", func(name string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() || path.Ext(name) == ".html" {
			return err
		}
		files = append(files, strings.TrimPrefix(name, "assets/"))
		return nil
	})
	if err != nil {
		panic(err)
	}
	drawings := map[string]bool{}
	for _, name := range product.Drawings {
		drawings["desenhos/"+name+".png"] = true
	}
	for _, area := range areas {
		for address, file := range pages[area] {
			handler := page(area, file, "")
			// The shop's public page is at its own address. Only a shape that can be
			// a shop's address gets it; a robot's file or a typo is a plain 404.
			if address == "/{slug}" {
				shop := handler
				handler = func(w http.ResponseWriter, r *http.Request) {
					if !slugShape.MatchString(r.PathValue("slug")) {
						http.NotFound(w, r)
						return
					}
					shop(w, r)
				}
			}
			mux.HandleFunc("GET "+address, handler)
		}
		for _, file := range files {
			cache := ""
			switch {
			// Built files carry a hash in their names.
			case strings.HasPrefix(file, "app/"):
				cache = "public, max-age=31536000, immutable"
			// Fixed names: pictures and fonts that many pages point at.
			case drawings[file] || strings.HasPrefix(file, "brand/") || strings.HasPrefix(file, "fonts/"):
				cache = "public, max-age=86400"
			}
			mux.HandleFunc("GET /assets/"+area+"/"+file, page(area, file, cache))
		}
	}
}
