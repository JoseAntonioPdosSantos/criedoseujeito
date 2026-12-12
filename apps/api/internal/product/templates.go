package product

import (
	"embed"
	"encoding/json"
	"fmt"
	"sort"
)

//go:embed templates/*.json
var templateFiles embed.FS

// Template is a model of the platform's library: a starting point a shop copies
// and then owns. The models are data (the JSON files beside this one), not code;
// the library table is seeded from them and an administrator edits it from there.
type Template struct {
	Position   int    `json:"position"`
	Key        string `json:"key"`
	Name       string `json:"name"`
	Summary    string `json:"summary"`
	Commercial string `json:"commercial"` // what the model is, commercially
	Version    int    `json:"version"`
	Type       Type   `json:"type"`
}

// Templates returns the initial library in display order.
func Templates() ([]Template, error) {
	files, err := templateFiles.ReadDir("templates")
	if err != nil {
		return nil, err
	}
	out := make([]Template, 0, len(files))
	for _, f := range files {
		raw, err := templateFiles.ReadFile("templates/" + f.Name())
		if err != nil {
			return nil, err
		}
		var t Template
		if err := json.Unmarshal(raw, &t); err != nil {
			return nil, fmt.Errorf("%s: %w", f.Name(), err)
		}
		out = append(out, t)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Position < out[j].Position })
	return out, nil
}

// Clone makes an independent copy of the model for a shop: nothing is shared
// with the library or with other shops, and the copy remembers where it came from.
func (t Template) Clone() Type {
	raw, _ := json.Marshal(t.Type)
	var c Type
	_ = json.Unmarshal(raw, &c)
	c.ID = t.Key
	c.Origin = &Origin{TemplateKey: t.Key, Version: t.Version}
	return c
}
