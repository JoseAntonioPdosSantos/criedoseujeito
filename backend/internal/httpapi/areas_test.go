package httpapi

import (
	"go/parser"
	"go/token"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"testing"

	"criedoseujeito/api/internal/httpapi/admin"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/httpapi/loja"
	"criedoseujeito/api/internal/httpapi/painel"
	"criedoseujeito/api/internal/httpapi/usuario"
)

type routes struct {
	area string
	list *[]string
}

func (r routes) Handle(pattern string, _ http.Handler) {
	*r.list = append(*r.list, r.area+" "+pattern)
}

func (r routes) HandleFunc(pattern string, _ func(http.ResponseWriter, *http.Request)) {
	r.Handle(pattern, nil)
}

var areas = map[string]func(comum.Mux, *comum.Server){
	"usuario": usuario.Register, "loja": loja.Register, "painel": painel.Register, "admin": admin.Register,
}

// The routes and the area that answers each are written down (decision 0038): a change
// to the list is made on purpose, here and in testdata/routes.txt.
func TestEveryRouteBelongsToItsArea(t *testing.T) {
	want, err := os.ReadFile("testdata/routes.txt")
	if err != nil {
		t.Fatal(err)
	}
	base := &comum.Server{Log: slog.Default()}
	got := []string{"comum GET /healthz", "comum GET /readyz"}
	for name, register := range areas {
		register(routes{name, &got}, base)
	}
	slices.Sort(got)
	if strings.Join(got, "\n")+"\n" != string(want) {
		t.Errorf("routes changed:\n%s", strings.Join(got, "\n"))
	}
	var all []string
	register(routes{"", &all}, base)
	if len(all) != len(got) {
		t.Errorf("the handler registers %d routes, the areas and health checks %d", len(all), len(got))
	}
}

// An area may use what is common and the rules, never another area (decision 0038).
func TestNoAreaImportsAnother(t *testing.T) {
	const root = "criedoseujeito/api/internal/httpapi"
	for _, dir := range []string{"comum", "usuario", "loja", "painel", "admin"} {
		files, _ := filepath.Glob(dir + "/*.go")
		if len(files) == 0 {
			t.Fatalf("no files in %s", dir)
		}
		for _, file := range files {
			f, err := parser.ParseFile(token.NewFileSet(), file, nil, parser.ImportsOnly)
			if err != nil {
				t.Fatal(err)
			}
			for _, spec := range f.Imports {
				path, _ := strconv.Unquote(spec.Path.Value)
				if path == root || (strings.HasPrefix(path, root+"/") && path != root+"/comum") {
					t.Errorf("%s imports %s", file, path)
				}
			}
		}
	}
}
