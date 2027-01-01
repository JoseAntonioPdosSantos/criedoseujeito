package feature

import (
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
)

// Every switch the programs read is in the example of development and reaches the containers in service.
func TestEverySwitchIsInTheExamples(t *testing.T) {
	const root = "../../.."
	example, err := os.ReadFile(filepath.Join(root, ".env.example"))
	if err != nil {
		t.Skip("outside the repository")
	}
	compose, err := os.ReadFile(filepath.Join(root, "infra/compose.app.yml"))
	if err != nil {
		t.Fatal(err)
	}
	names := map[string]bool{}
	for _, n := range append(append([]string{}, Names...), Later...) {
		names["MC_FEATURE_"+strings.ToUpper(n)] = true
	}
	read := regexp.MustCompile(`"(MC_FEATURE_[A-Z_]*[A-Z]|MC_CAMPAIGN_DIR|MC_GUIDE_MONITOR_FIXTURES|MC_WEBHOOK_TEST_HOSTS|MC_CONNECT_SANDBOX)"`)
	err = filepath.WalkDir("../..", func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() || !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return err
		}
		raw, err := os.ReadFile(path)
		for _, m := range read.FindAllStringSubmatch(string(raw), -1) {
			names[m[1]] = true
		}
		return err
	})
	if err != nil {
		t.Fatal(err)
	}
	for name := range names {
		if !strings.Contains(string(example), "# "+name+"=") {
			t.Errorf(".env.example lacks %s", name)
		}
		if !strings.Contains(string(compose), name+": ") {
			t.Errorf("compose.app.yml lacks %s", name)
		}
	}
}
