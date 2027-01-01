// The investigation of decision 0079 is a task of the system: fixed rules over what was observed, no model and no
// outside service. It compares a version with the one before, points at what may matter and leaves the questions
// open. Whether anything is in force, applies or is owed is a person's to say.
package regmonitor

import (
	"context"
	"encoding/json"
	"regexp"
	"slices"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
)

// Facts is what the rules found. Every line of Added and Removed is a piece of the observed text, as it came.
type Facts struct {
	Added     []string `json:"added"`
	Removed   []string `json:"removed"`
	Allergens []string `json:"allergens"`
	Dates     []string `json:"dates"`
	Topics    []string `json:"topics"`
	Questions []string `json:"questions"`
	Method    string   `json:"method"`
}

const (
	method    = "Regras fixas do sistema, sem modelo de IA e sem consultar nada fora do que foi observado. Não diz se vigora, a quem se aplica nem o que é obrigatório."
	maxPieces = 30
)

var dates = regexp.MustCompile(`\b\d{2}/\d{2}/\d{4}\b`)

// pieces cuts a text in its sentences, to compare two versions.
func pieces(s string) []string {
	out := []string{}
	for _, p := range strings.SplitAfter(s, ". ") {
		if p = strings.TrimSpace(p); p != "" {
			out = append(out, p)
		}
	}
	return out
}

func missing(from, in []string) []string {
	out := []string{}
	for _, p := range from {
		if !slices.Contains(in, p) && len(out) < maxPieces {
			out = append(out, p)
		}
	}
	return out
}

func mentioned(text string) []string {
	text = " " + strings.Join(strings.FieldsFunc(fold(text), func(r rune) bool { return (r < 'a' || r > 'z') && (r < '0' || r > '9') }), " ") + " "
	out := []string{}
	for _, a := range catalog.Allergens {
		if strings.Contains(text, " "+fold(strings.ReplaceAll(a, "_", " "))+" ") {
			out = append(out, a)
		}
	}
	return out
}

// study applies the rules to a version and the one before it (empty when there is none).
func study(kind string, version int, title, body, before string) (f Facts, priority string, reasons []string) {
	f = Facts{Added: []string{}, Removed: []string{}, Topics: []string{}, Method: method,
		Allergens: mentioned(title + " " + body), Dates: dates.FindAllString(title+" "+body, maxPieces)}
	if f.Dates == nil {
		f.Dates = []string{}
	}
	if version > 1 {
		f.Added, f.Removed = missing(pieces(body), pieces(before)), missing(pieces(before), pieces(body))
	}
	f.Questions = []string{"O texto confere com a publicação oficial certificada?", "Qual é a data de vigência, e há regra de transição?",
		"A que atividades e lugares se aplica, e quais são as exceções?"}
	priority, reasons = "LOW", []string{}
	raise := func(to, why string) {
		if to == "HIGH" || priority == "LOW" {
			priority = to
		}
		reasons = append(reasons, why)
	}
	switch kind {
	case "CONSULTATION":
		f.Questions = append(f.Questions, "É consulta ou proposta: existe ato publicado depois dela?")
		reasons = append(reasons, "Fala em consulta pública: não é, por si, obrigação nova.")
	case "RECTIFICATION":
		raise("MEDIUM", "Fala em retificação.")
	case "REVOCATION_MENTIONED":
		f.Questions = append(f.Questions, "O que exatamente é revogado, e a partir de quando?")
		raise("MEDIUM", "Fala em revogação.")
	case "CHANGED":
		raise("MEDIUM", "O texto mudou em relação à versão anterior.")
	}
	if len(f.Allergens) > 0 {
		raise("MEDIUM", "Cita alergênico da lista.")
		if version > 1 && kind != "CONSULTATION" {
			raise("HIGH", "Mudança em texto que cita alergênico.")
		}
	}
	if len(reasons) == 0 {
		reasons = append(reasons, "Primeira observação deste documento, sem sinal específico.")
	}
	return f, priority, reasons
}

// Investigate writes the draft dossier of every observed version that has none. Running it again writes nothing.
func Investigate(ctx context.Context, pool *pgxpool.Pool) (written int, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		type item struct {
			ID, URL, Kind, Title, Body, Before string
			Version                            int
		}
		rows, err := tx.Query(ctx, `SELECT i.id::text, i.url, i.kind, i.title, i.body,
				coalesce((SELECT p.body FROM guide_monitor_item p WHERE p.url = i.url AND p.version < i.version ORDER BY p.version DESC LIMIT 1), ''), i.version
			FROM guide_monitor_item i WHERE NOT EXISTS (SELECT 1 FROM guide_dossier d WHERE d.item_id = i.id) ORDER BY i.observed_at LIMIT $1`, maxItems)
		if err != nil {
			return err
		}
		items, err := pgx.CollectRows(rows, pgx.RowToStructByPos[item])
		if err != nil {
			return err
		}
		for _, i := range items {
			facts, priority, reasons := study(i.Kind, i.Version, i.Title, i.Body, i.Before)
			// Published topics that rest on a source with this address.
			topics, err := tx.Query(ctx, `SELECT DISTINCT t.slug FROM guide_source s
				JOIN guide_version v ON v.state = 'PUBLISHED' AND position(s.id::text in v.content::text) > 0
				JOIN guide_topic t ON t.id = v.topic_id WHERE s.url = $1 ORDER BY t.slug`, i.URL)
			if err != nil {
				return err
			}
			if facts.Topics, err = pgx.CollectRows(topics, pgx.RowTo[string]); err != nil {
				return err
			}
			if facts.Topics == nil {
				facts.Topics = []string{}
			}
			raw, err := json.Marshal(facts)
			if err != nil {
				return err
			}
			tag, err := tx.Exec(ctx, `INSERT INTO guide_dossier (item_id, facts, priority, reasons) VALUES ($1::uuid, $2, $3, $4) ON CONFLICT (item_id) DO NOTHING`,
				i.ID, raw, priority, reasons)
			if err != nil {
				return err
			}
			written += int(tag.RowsAffected())
		}
		return nil
	})
	return written, err
}
