package costing

import (
	"context"
	"crypto/sha256"
	"encoding/csv"
	"encoding/hex"
	"errors"
	"io"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// Import of supply costs from a CSV file (decision 0078): preview first, then the whole batch or nothing. Only costs
// of supplies come in; no stock, order or customer data. A supply is changed only when the file names its id: a
// name alone never overwrites.

// Bounds of a file.
const (
	MaxImportRows  = 500
	MaxImportBytes = 256 << 10
)

// ImportColumns is the header of the model file, separated by ";" or ",".
var ImportColumns = []string{"id", "nome", "tipo", "unidade", "quantidade", "preco", "rendimento", "vigencia", "origem", "categoria", "comportamento"}

// ImportRow is one line of the file as it would be applied.
type ImportRow struct {
	Line          int    `json:"line"`
	ID            string `json:"id,omitempty"`
	Name          string `json:"name"`
	Unit          string `json:"unit"`
	Action        string `json:"action"` // create, update or error
	OldPriceCents *int64 `json:"oldPriceCents"`
	NewPriceCents int64  `json:"newPriceCents"`
	Error         string `json:"error,omitempty"`

	input Input
}

// ImportPlan is what applying the file would do.
type ImportPlan struct {
	Hash    string      `json:"hash"`
	Rows    []ImportRow `json:"rows"`
	Valid   int         `json:"valid"`
	Invalid int         `json:"invalid"`
	Applied bool        `json:"applied"` // this same file was applied before: nothing is done again
	Created int         `json:"created"`
	Updated int         `json:"updated"`
}

var kindNames = map[string]Kind{"peso": Mass, "volume": Volume, "unidade": Unit, "tempo": Time, "comprimento": Length,
	"mass": Mass, "unit": Unit, "time": Time, "length": Length}

var categoryNames = map[string]string{"": "", "material": "material", "embalagem": "packaging", "mao de obra": "labor", "mão de obra": "labor",
	"energia": "energy", "servico": "service", "serviço": "service", "outro": "other"}

var behaviourNames = map[string]string{"": "", "variavel": "variable", "variável": "variable", "fixo": "fixed"}

// formula says a spreadsheet would run the text instead of showing it.
func formula(s string) bool { return s != "" && strings.ContainsRune("=+-@\t\r", rune(s[0])) }

// parseImport reads the file. It judges each row on its own; what depends on the shop's supplies is judged after.
func parseImport(raw string) ([]ImportRow, error) {
	if len(raw) > MaxImportBytes {
		return nil, bad("csv", "O arquivo é grande demais (até 256 KB)")
	}
	raw = strings.TrimPrefix(raw, "\ufeff")
	if !utf8.ValidString(raw) || strings.ContainsRune(raw, 0) {
		return nil, bad("csv", "Salve o arquivo como CSV em UTF-8")
	}
	header, _, _ := strings.Cut(raw, "\n")
	r := csv.NewReader(strings.NewReader(raw))
	if strings.Contains(header, ";") {
		r.Comma = ';'
	}
	r.TrimLeadingSpace = true
	first, err := r.Read()
	if err != nil {
		return nil, bad("csv", "O arquivo está vazio")
	}
	col := map[string]int{}
	for i, name := range first {
		col[strings.ToLower(strings.TrimSpace(name))] = i
	}
	for _, need := range []string{"nome", "tipo", "unidade", "quantidade", "preco"} {
		if _, ok := col[need]; !ok {
			return nil, bad("csv", "Falta a coluna "+need+". Colunas: "+strings.Join(ImportColumns, ";"))
		}
	}
	rows := []ImportRow{}
	for line := 2; ; line++ {
		rec, err := r.Read()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return nil, bad("csv", "Linha "+strconv.Itoa(line)+": número de colunas ou aspas incorretos")
		}
		if len(rows) == MaxImportRows {
			return nil, bad("csv", "Até 500 linhas por arquivo")
		}
		get := func(name string) string {
			if i, ok := col[name]; ok && i < len(rec) {
				return strings.TrimSpace(rec[i])
			}
			return ""
		}
		row := ImportRow{Line: line, ID: get("id"), Name: get("nome"), Unit: get("unidade"), Action: "create"}
		fail := func(message string) {
			if row.Error == "" {
				row.Action, row.Error = "error", message
			}
		}
		for _, text := range []string{row.Name, get("origem"), row.ID} {
			if formula(text) {
				fail("o texto começa com um sinal que a planilha executaria como fórmula")
			}
		}
		kind, ok := kindNames[strings.ToLower(get("tipo"))]
		if !ok {
			fail("tipo: use peso, volume, unidade, tempo ou comprimento")
		}
		cents, err := ParseDecimal(strings.TrimSpace(strings.TrimPrefix(get("preco"), "R$")), 2)
		if err != nil {
			fail("preço inválido: escreva como 12,50")
		}
		category, ok := categoryNames[strings.ToLower(get("categoria"))]
		if !ok {
			fail("categoria desconhecida")
		}
		behaviour, ok := behaviourNames[strings.ToLower(get("comportamento"))]
		if !ok {
			fail("comportamento: use variável ou fixo")
		}
		from := get("vigencia")
		if d, err := time.Parse("02/01/2006", from); err == nil {
			from = d.Format("2006-01-02")
		}
		row.NewPriceCents = cents
		row.input = Input{Name: row.Name, Kind: kind, PurchaseUnit: row.Unit, PackQty: get("quantidade"), PriceCents: &cents,
			YieldPercent: get("rendimento"), Source: get("origem"), ValidFrom: from, Category: category, Behaviour: behaviour}
		rows = append(rows, row)
	}
	if len(rows) == 0 {
		return nil, bad("csv", "O arquivo não tem nenhuma linha de insumo")
	}
	return rows, nil
}

// PlanImport says what the file would do to the shop's supplies. It writes nothing.
func PlanImport(ctx context.Context, tx pgx.Tx, raw string, today time.Time) (ImportPlan, error) {
	sum := sha256.Sum256([]byte(raw))
	p := ImportPlan{Hash: hex.EncodeToString(sum[:]), Rows: []ImportRow{}}
	rows, err := parseImport(raw)
	if err != nil {
		return p, err
	}
	err = tx.QueryRow(ctx, `SELECT created, updated FROM cost_import WHERE file_hash = $1`, p.Hash).Scan(&p.Created, &p.Updated)
	switch {
	case err == nil:
		p.Applied = true
		return p, nil
	case !errors.Is(err, pgx.ErrNoRows):
		return p, err
	}
	type have struct {
		id, name string
		price    int64
		revision int
		active   bool
	}
	byID, byName := map[string]have{}, map[string]have{}
	found, err := tx.Query(ctx, `SELECT id::text, name, price_cents, revision, active FROM cost_ingredient`)
	if err != nil {
		return p, err
	}
	var h have
	if _, err := pgx.ForEachRow(found, []any{&h.id, &h.name, &h.price, &h.revision, &h.active}, func() error {
		byID[h.id] = h
		if h.active {
			byName[strings.ToLower(h.name)] = h
		}
		return nil
	}); err != nil {
		return p, err
	}
	seen := map[string]int{}
	for i := range rows {
		row := &rows[i]
		fail := func(message string) {
			if row.Error == "" {
				row.Action, row.Error = "error", message
			}
		}
		name := strings.ToLower(strings.Join(strings.Fields(row.Name), " "))
		if first, dup := seen[name]; dup {
			fail("mesmo nome da linha " + strconv.Itoa(first))
		}
		seen[name] = row.Line
		same, named := byName[name]
		switch {
		case row.ID != "":
			old, ok := byID[row.ID]
			switch {
			case !ok || !old.active:
				fail("id desconhecido ou de insumo inativo")
			case named && same.id != row.ID:
				fail("outro insumo ativo já usa este nome")
			default:
				row.Action, row.OldPriceCents, row.input.Revision = "update", &old.price, old.revision
				if row.Error != "" {
					row.Action = "error"
				}
			}
		case named:
			row.OldPriceCents = &same.price
			fail("já existe um insumo com este nome: para mudar o preço dele, informe o id " + same.id)
		}
		if _, err := check(row.input, today); err != nil {
			var field *FieldError
			if errors.As(err, &field) {
				fail(field.Message)
			}
		}
		if row.Error == "" {
			p.Valid++
		} else {
			p.Invalid++
		}
	}
	p.Rows = rows
	return p, nil
}

// ApplyImport applies a file that was previewed (same hash): every row, or nothing. changed is told of each supply
// whose cost changed. The same file again does nothing.
func ApplyImport(ctx context.Context, tx pgx.Tx, actor, raw, hash string, today time.Time, changed func(Ingredient) error) (ImportPlan, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return ImportPlan{}, err
	}
	p, err := PlanImport(ctx, tx, raw, today)
	switch {
	case err != nil:
		return p, err
	case p.Hash != hash:
		return p, bad("csv", "O arquivo mudou depois da prévia. Confira de novo")
	case p.Applied:
		return p, nil
	case p.Invalid > 0:
		return p, bad("csv", "Há linhas com erro: nada foi gravado. Corrija o arquivo")
	}
	for _, row := range p.Rows {
		if row.Action == "update" {
			before, err := Get(ctx, tx, row.ID)
			if err != nil {
				return p, err
			}
			after, err := Update(ctx, tx, actor, row.ID, row.input, today)
			if err != nil {
				return p, err
			}
			p.Updated++
			if after.UnitCostMicro != before.UnitCostMicro {
				if err := changed(after); err != nil {
					return p, err
				}
			}
			continue
		}
		if _, err := Create(ctx, tx, actor, row.input, today); err != nil {
			return p, err
		}
		p.Created++
	}
	_, err = tx.Exec(ctx, `INSERT INTO cost_import (tenant_id, file_hash, created, updated, applied_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, nullif($4, '')::uuid)`, p.Hash, p.Created, p.Updated, actor)
	return p, err
}
