// Package web serves the screens. Their sources are in apps/ and packages/;
// `make web` assembles them into assets/, one folder for each area and one for
// what they share. Each area has its pages, and its supporting files and the
// common ones under /assets/{area}/, so the proxy knows whose they are.
package web

import (
	"bytes"
	"compress/gzip"
	"embed"
	"io/fs"
	"net/http"
	"os"
	"path"
	"regexp"
	"strings"
	"sync"

	"criedoseujeito/api/internal/guide"
)

//go:embed assets
var assets embed.FS

var contentTypes = map[string]string{
	".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
	".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webp": "image/webp",
	".txt": "text/plain; charset=utf-8", ".json": "application/json; charset=utf-8",
}

// Areas are the four parts of the system that have screens (decision 0038).
var Areas = []string{"usuario", "loja", "painel", "admin"}

var slugShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// assetRef is a reference to a supporting file, at the start of a text: the
// addresses of the API that have "/assets/" in the middle are not one.
var assetRef = regexp.MustCompile("([\"'`(])/assets/")

// appPage is the customer's app. It and the shop's public page are the pages the panel may frame.
const appPage = "app/index.html"

// pages are each area's addresses and the file of its folder that answers them.
var pages = map[string]map[string]string{
	"usuario": {"/conta": "conta.html", "/{slug}/a": appPage},
	"loja":    {"/{slug}": "vitrine.html"},
	"painel": {
		"/cadastro": "cadastro.html", "/login": "painel.html", "/painel/recuperar": "senha.html", "/painel/redefinir": "senha.html", "/termos": "termos.html", "/privacidade": "privacidade.html",
		"/painel": "painel.html", "/painel/agenda": "agenda.html",
		"/painel/aparencia": "aparencia.html", "/painel/catalogo": "catalogo.html", "/painel/comecar": "comecar.html",
		"/painel/custos": "custos.html", "/painel/empresa": "empresa.html", "/painel/hoje": "hoje.html",
		"/painel/modelos": "modelos.html", "/painel/modelos/editar": "editar.html",
		"/painel/modelos-predefinidos": "predefinidos.html", "/painel/pedidos": "pedidos.html",
		"/painel/reputacao": "reputacao.html", "/painel/situacao": "situacao.html", "/painel/plano": "plano.html", "/painel/relatorio": "relatorio.html",
		"/painel/empresas": "empresas.html", "/painel/empresas/nova-loja": "nova-loja.html", "/painel/rede": "rede.html",
		"/painel/convite":   "convite.html",
		"/painel/simulador": "simulador.html",
		"/painel/guia":      "guia.html",
	},
	"admin": {"/admin": "admin.html", "/admin/confianca": "central.html", "/admin/guia": "guia.html"},
}

// Register adds the pages and supporting files of the given areas to the mux.
func Register(mux *http.ServeMux, areas ...string) {
	// source is where the file is: in the area's folder, or in the common one.
	page := func(area, source, cache string) http.HandlerFunc {
		raw, err := assets.ReadFile(source)
		if err != nil {
			panic(err)
		}
		// Prepared once, when first asked for.
		ext := path.Ext(source)
		body := sync.OnceValue(func() []byte {
			if ext == ".html" || ext == ".js" || ext == ".css" {
				return assetRef.ReplaceAll(raw, []byte("${1}/assets/"+area+"/"))
			}
			return raw
		})
		// Pictures and fonts already are compressed.
		var packed func() []byte
		if ext != ".woff2" && ext != ".png" && ext != ".webp" {
			packed = sync.OnceValue(func() []byte {
				var buf bytes.Buffer
				zw, _ := gzip.NewWriterLevel(&buf, gzip.BestCompression)
				_, _ = zw.Write(body())
				_ = zw.Close()
				return buf.Bytes()
			})
		}
		contentType := contentTypes[ext]
		// Only the panel, on this same address (the simulator and the preview of the
		// shop page), may frame a page, and only those two.
		framedBy := "'none'"
		if strings.HasSuffix(source, "/"+appPage) || strings.HasSuffix(source, "/vitrine.html") {
			framedBy = "'self'"
		}
		// The signup and the public forms of the storefront ask Cloudflare's challenge when it is set up; only those
		// pages may load it.
		policy := "default-src 'self'; img-src 'self' data:; "
		if (strings.HasSuffix(source, "/cadastro.html") || strings.HasSuffix(source, "/vitrine.html")) && os.Getenv("MC_TURNSTILE_SITE_KEY") != "" {
			policy += "script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; "
		}
		return func(w http.ResponseWriter, r *http.Request) {
			h := w.Header()
			h.Set("Content-Type", contentType)
			h.Set("Content-Security-Policy", policy+"frame-ancestors "+framedBy+"; base-uri 'none'; form-action 'self'")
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
	for _, area := range areas {
		for address, file := range pages[area] {
			// The shop's guide and its curation have no page while off (decision 0059).
			if file == "guia.html" && !guide.Enabled() {
				continue
			}
			handler := page(area, "assets/"+area+"/"+file, "")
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
		// Every file that is not a page, the area's and the common ones. Each gets
		// its own route: a wildcard under /assets would clash with /{slug}/a.
		for _, folder := range []string{area, "comum"} {
			root := "assets/" + folder + "/"
			err := fs.WalkDir(assets, "assets/"+folder, func(source string, d fs.DirEntry, err error) error {
				if err != nil || d.IsDir() || path.Ext(source) == ".html" {
					return err
				}
				file := strings.TrimPrefix(source, root)
				cache := ""
				switch {
				// Built files carry a hash in their names.
				case strings.HasPrefix(file, "app/"):
					cache = "public, max-age=31536000, immutable"
				// Fixed names: pictures and fonts that many pages point at.
				case strings.HasPrefix(file, "desenhos/") || strings.HasPrefix(file, "brand/") || strings.HasPrefix(file, "fonts/"):
					cache = "public, max-age=86400"
				}
				mux.HandleFunc("GET /assets/"+area+"/"+file, page(area, source, cache))
				return nil
			})
			if err != nil {
				panic(err)
			}
		}
	}
}
