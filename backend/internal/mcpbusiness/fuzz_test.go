package mcpbusiness

import (
	"encoding/json"
	"testing"
)

// The arguments come from outside: any of them is refused or is an object the schema of the tool takes.
func FuzzArguments(f *testing.F) {
	for _, s := range []string{`{}`, `null`, `[]`, `{"inicio":"2027-01-01","fim":"2027-01-31"}`, `{"tenant_id":"x"}`,
		`{"limite":1e99}`, `{"data":{"a":1}}`, `{"cursor":"0.x"}`, "{\"data\":\"\x00\"}"} {
		f.Add(s)
	}
	tools := With(true, true)
	f.Fuzz(func(t *testing.T, raw string) {
		for _, tool := range tools {
			args, err := tool.Check(json.RawMessage(raw))
			if err != nil {
				continue
			}
			var v map[string]any
			if json.Unmarshal(args, &v) != nil {
				t.Fatalf("%s took what is not an object: %q", tool.Name, raw)
			}
			for name := range v {
				if _, ok := tool.Schema.Properties[name]; !ok {
					t.Fatalf("%s took a field of another name: %q", tool.Name, raw)
				}
			}
		}
	})
}
