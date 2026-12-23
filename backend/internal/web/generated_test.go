package web

import (
	"bytes"
	"io/fs"
	"os"
	"path"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

// The embedded copies are those of the sources in apps/ and packages/: an edit
// that did not go through `make web` would never reach the screen.
func TestScreensAreUpToDate(t *testing.T) {
	const root = "../../../"
	folders := map[string][]string{
		"usuario": {"apps/usuario/telas"}, "loja": {"apps/loja"}, "painel": {"apps/painel"},
		"admin": {"apps/admin"}, "comum": {"packages/marca", "packages/comum"},
	}
	sources := map[string]bool{}
	for folder, list := range folders {
		for _, dir := range list {
			err := fs.WalkDir(os.DirFS(root+dir), ".", func(name string, d fs.DirEntry, err error) error {
				if err != nil || d.IsDir() {
					return err
				}
				copied := path.Join("assets", folder, name)
				sources[copied] = true
				want, err := os.ReadFile(root + dir + "/" + name)
				if err != nil {
					return err
				}
				if got, err := assets.ReadFile(copied); err != nil || !bytes.Equal(got, want) {
					t.Errorf("%s/%s changed: run make web", dir, name)
				}
				return nil
			})
			if err != nil {
				t.Fatal(err)
			}
		}
	}
	err := fs.WalkDir(assets, "assets", func(name string, d fs.DirEntry, err error) error {
		// The customer's app is compiled, not copied; CI builds it again and compares.
		if err == nil && !d.IsDir() && !sources[name] && !strings.HasPrefix(name, "assets/usuario/app/") {
			t.Errorf("%s has no source: run make web", name)
		}
		return err
	})
	if err != nil {
		t.Fatal(err)
	}
}

// Every 3D drawing a product may have has its picture.
func TestEveryDrawingHasAPicture(t *testing.T) {
	for _, name := range product.Drawings {
		if _, err := assets.ReadFile("assets/comum/desenhos/" + name + ".png"); err != nil {
			t.Error(err)
		}
	}
}
