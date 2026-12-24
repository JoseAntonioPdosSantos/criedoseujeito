package proxy_test

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"

	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/proxy"
	"criedoseujeito/api/internal/web"
)

var param = regexp.MustCompile(`\{[^}]+\}`)

// Every route of the API reaches the program that has it.
func TestEveryRouteReachesItsArea(t *testing.T) {
	raw, err := os.ReadFile("../httpapi/testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	for _, line := range strings.Split(strings.TrimSpace(string(raw)), "\n") {
		f := strings.Fields(line)
		if f[0] == "comum" {
			continue
		}
		path := param.ReplaceAllString(f[2], "abc")
		if got := proxy.Area(path); got != f[0] {
			t.Errorf("%s: proxy sends to %q, the route is of %q", path, got, f[0])
		}
	}
}

// Each area serves every page it has and every file those pages point at.
func TestPagesAndTheirFilesReachTheirArea(t *testing.T) {
	pages := map[string][]string{
		"usuario": {"/conta", "/doceria/a"},
		"loja":    {"/doceria"},
		"painel": {"/cadastro", "/login", "/painel/recuperar", "/painel/redefinir", "/termos", "/privacidade", "/painel", "/painel/agenda", "/painel/aparencia", "/painel/catalogo",
			"/painel/comecar", "/painel/custos", "/painel/empresa", "/painel/hoje", "/painel/modelos",
			"/painel/modelos/editar", "/painel/modelos-predefinidos", "/painel/pedidos", "/painel/reputacao", "/painel/simulador"},
		"admin": {"/admin", "/admin/confianca"},
	}
	ref := regexp.MustCompile("[\"'`(](/assets/[A-Za-z0-9_./-]+\\.[a-z0-9]+)")
	relative := regexp.MustCompile(`(?:from|import)\s*\(?\s*["']\./([A-Za-z0-9_.-]+\.js)["']`)
	for area, list := range pages {
		mux := http.NewServeMux()
		web.Register(mux, area)
		seen := map[string]bool{}
		queue := append([]string(nil), list...)
		for len(queue) > 0 {
			path := queue[0]
			queue = queue[1:]
			if seen[path] {
				continue
			}
			seen[path] = true
			if got := proxy.Area(path); got != area {
				t.Errorf("%s: proxy sends to %q, want %q", path, got, area)
			}
			w := httptest.NewRecorder()
			mux.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
			if w.Code != http.StatusOK {
				t.Errorf("%s (%s): %d", path, area, w.Code)
				continue
			}
			body := w.Body.String()
			for _, m := range ref.FindAllStringSubmatch(body, -1) {
				queue = append(queue, m[1])
			}
			for _, m := range relative.FindAllStringSubmatch(body, -1) {
				queue = append(queue, path[:strings.LastIndex(path, "/")+1]+m[1])
			}
		}
	}
}

func TestProxy(t *testing.T) {
	dir := t.TempDir()
	socket := func(area string) string { return filepath.Join(dir, area+".sock") }
	running := map[string]*http.Server{}
	for _, area := range proxy.Areas {
		listener, err := process.Listen(socket(area))
		if err != nil {
			t.Fatal(err)
		}
		if info, err := os.Stat(socket(area)); err != nil || info.Mode().Perm() != 0o600 {
			t.Fatalf("socket open to others: %v %v", info.Mode(), err)
		}
		srv := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path == "/readyz" {
				w.WriteHeader(http.StatusNoContent)
				return
			}
			_, _ = io.WriteString(w, area+" "+r.Host+" "+r.Header.Get("X-Real-IP")+" "+r.URL.RequestURI())
		})}
		go func() { _ = srv.Serve(listener) }()
		t.Cleanup(func() { _ = srv.Close() })
		running[area] = srv
	}
	if _, err := process.Listen(socket("loja")); err == nil {
		t.Fatal("a second program took the socket of a running one")
	}
	h := proxy.New(socket, slog.New(slog.DiscardHandler), "")
	get := func(path string) *httptest.ResponseRecorder {
		r := httptest.NewRequest("GET", "https://bolos.example"+path, nil)
		r.RemoteAddr = "203.0.113.7:4444"
		r.Header.Set("X-Real-IP", "1.2.3.4") // what a browser claims is not believed
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w
	}
	if got := get("/painel?x=1").Body.String(); got != "painel bolos.example 203.0.113.7 /painel?x=1" {
		t.Fatalf("forwarded %q", got)
	}
	for path, want := range map[string]int{"/healthz": 204, "/readyz": 204, "/": 404, "/a/b/c": 404, "/assets/outra/x.js": 404} {
		if code := get(path).Code; code != want {
			t.Errorf("%s: %d, want %d", path, code, want)
		}
	}

	// One area down leaves the others answering.
	_ = running["painel"].Close()
	for path, want := range map[string]int{"/painel": 503, "/doceria": 200, "/doceria/a": 200, "/admin": 200, "/readyz": 503} {
		if code := get(path).Code; code != want {
			t.Errorf("with the panel down, %s: %d, want %d", path, code, want)
		}
	}
}
