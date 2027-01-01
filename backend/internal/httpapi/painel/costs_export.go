package painel

import (
	"bytes"
	"context"
	"encoding/csv"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/scheduling"
)

// Exports of what the owner already sees, as CSV for a spreadsheet (decision 0078). The same reading as the
// screens, the basis and the coverage said in the file, what is unknown left empty, never zero. Built per request
// for the session's shop, never cached and never behind a link.

const exportVersion = "1"

// safeCell keeps a spreadsheet from running a text as a formula.
func safeCell(s string) string {
	if s != "" && strings.ContainsRune("=+-@\t\r", rune(s[0])) {
		return "'" + s
	}
	return s
}

// money is cents as a Brazilian spreadsheet reads them; empty when unknown.
func money(c *int64) string {
	if c == nil {
		return ""
	}
	v, sign := *c, ""
	if v < 0 {
		v, sign = -v, "-"
	}
	return fmt.Sprintf("%s%d,%02d", sign, v/100, v%100)
}

func percent(bps *int64) string { return money(bps) }

type sheetOut struct{ rows [][]string }

func (o *sheetOut) add(cells ...string) { o.rows = append(o.rows, cells) }

func (s *server) exportCosts(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	what := r.PathValue("what")
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	// Taking the data out is a right of its own in the plan (decision 0065).
	if !cur.Includes(func(f plans.Features) bool { return f.Export }) {
		comum.Problem(w, r, http.StatusForbidden, "PLAN_FEATURE", "O seu plano não inclui exportação. O que você já cadastrou continua guardado.")
		return
	}
	out := &sheetOut{}
	out.add("versao", exportVersion)
	out.add("conteudo", what)
	out.add("moeda", "BRL")
	out.add("gerado_em", time.Now().UTC().Format(time.RFC3339))
	err = s.shopTx(r, p, "COST_EXPORTED", func(tx pgx.Tx) error {
		switch what {
		case "overview":
			return exportOverview(r, tx, out, cur.Limits.MaxReportDays)
		case "ingredients":
			return exportIngredients(r.Context(), tx, out)
		case "sheets":
			return exportSheets(r.Context(), tx, out)
		case "closings":
			return exportClosings(r.Context(), tx, out)
		}
		return costing.ErrNotFound
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	var buf bytes.Buffer
	buf.WriteString("\ufeff")
	cw := csv.NewWriter(&buf)
	cw.Comma = ';'
	if err := cw.WriteAll(out.rows); err != nil {
		s.costFail(w, r, err)
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="custos-`+what+`.csv"`)
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write(buf.Bytes())
}

func exportOverview(r *http.Request, tx pgx.Tx, out *sheetOut, window *int) error {
	today, err := shopToday(r.Context(), tx)
	if err != nil {
		return err
	}
	from, e1 := time.Parse(scheduling.DateLayout, r.URL.Query().Get("from"))
	to, e2 := time.Parse(scheduling.DateLayout, r.URL.Query().Get("to"))
	if e1 != nil || e2 != nil || to.Before(from) || to.Sub(from) > 366*24*time.Hour {
		return &costing.FieldError{Field: "from", Message: "Informe um período de até 1 ano"}
	}
	if window != nil && int(to.Sub(from).Hours()/24)+1 > *window {
		return &costing.FieldError{Field: "to", Message: "O seu plano mostra um período menor por vez"}
	}
	policy, err := costing.GetPolicy(r.Context(), tx)
	if err != nil {
		return err
	}
	o, err := costconfig.OverviewOf(r.Context(), tx, from.Format(scheduling.DateLayout), to.Format(scheduling.DateLayout), today.Format(scheduling.DateLayout), policy)
	if err != nil {
		return err
	}
	out.add("periodo_inicio", o.From)
	out.add("periodo_fim", o.To)
	out.add("base", o.Basis)
	out.add("pedidos_confirmados", strconv.Itoa(o.Coverage.EligibleOrders))
	out.add("pedidos_com_custo_completo", strconv.Itoa(o.Coverage.CompleteOrders))
	out.add("receita_produtos", money(&o.RevenueCents))
	out.add("receita_entrega", money(&o.DeliveryCents))
	out.add("recebido", money(o.ReceivedCents))
	out.add("receita_com_custo_completo", money(&o.Coverage.CompleteRevenueCents))
	if t := o.Totals; t != nil {
		out.add("custo", money(&t.CostCents))
		out.add("contribuicao", money(&t.ContributionCents))
		out.add("resultado", money(&t.ResultCents))
	} else {
		out.add("custo", "")
		out.add("contribuicao", "")
		out.add("resultado", "")
	}
	if o.Truncated {
		out.add("aviso", "período com pedidos demais: arquivo parcial")
	}
	out.add("")
	out.add("produto", "unidades", "vendas", "vendas_com_custo", "receita_com_custo", "custo", "contribuicao", "contribuicao_pct", "observacao")
	for _, x := range o.Products {
		out.add(safeCell(x.Name), strconv.Itoa(x.Units), strconv.Itoa(x.Lines), strconv.Itoa(x.LinesKnown),
			money(x.PriceCents), money(x.CostCents), money(x.ContributionCents), percent(x.ContributionBps), x.Reason)
	}
	return nil
}

func exportIngredients(ctx context.Context, tx pgx.Tx, out *sheetOut) error {
	out.add(costing.ImportColumns...)
	kinds := map[costing.Kind]string{costing.Mass: "peso", costing.Volume: "volume", costing.Unit: "unidade", costing.Time: "tempo", costing.Length: "comprimento"}
	categories := map[string]string{"material": "material", "packaging": "embalagem", "labor": "mão de obra", "energy": "energia", "service": "serviço", "other": "outro"}
	behaviours := map[string]string{"variable": "variável", "fixed": "fixo"}
	for offset := 0; ; offset += costing.MaxPage {
		items, total, err := costing.List(ctx, tx, costing.Filter{Limit: costing.MaxPage, Offset: offset})
		if err != nil {
			return err
		}
		for _, i := range items {
			price := i.PriceCents
			out.add(i.ID, safeCell(i.Name), kinds[i.Kind], i.PurchaseUnit, strings.Replace(i.PackQty, ".", ",", 1), money(&price),
				strings.Replace(i.YieldPercent, ".", ",", 1), i.ValidFrom, safeCell(i.Source), categories[i.Category], behaviours[i.Behaviour])
		}
		if offset+len(items) >= total || len(items) == 0 {
			return nil
		}
	}
}

func exportSheets(ctx context.Context, tx pgx.Tx, out *sheetOut) error {
	all, err := costing.All(ctx, tx)
	if err != nil {
		return err
	}
	draft, err := draftDocument(ctx, tx)
	if err != nil {
		return err
	}
	out.add("ficha", "tipo", "estado", "rende", "unidade", "custo_total", "revisao")
	for _, s := range all {
		if !s.Active {
			continue
		}
		name := s.Name
		if s.Target != nil {
			name = targetLabel(draft, *s.Target)
		}
		var total *int64
		if s.Result.State == costing.Complete && s.Result.TotalMicro != nil {
			c := (*s.Result.TotalMicro + costing.MicroPerCent/2) / costing.MicroPerCent
			total = &c
		}
		out.add(safeCell(name), s.Kind, s.Result.State, strings.Replace(s.OutputQty, ".", ",", 1), s.OutputUnit, money(total), strconv.Itoa(s.Revision))
	}
	return nil
}

func exportClosings(ctx context.Context, tx pgx.Tx, out *sheetOut) error {
	list, err := costconfig.ListClosings(ctx, tx)
	if err != nil {
		return err
	}
	out.add("inicio", "fim", "estoque_inicial", "compras", "estoque_final", "cmv_apurado", "receita", "cmv_pct", "teorico", "teorico_pct", "comparavel", "revisao", "metodo")
	for _, c := range list {
		x := c.Result
		comparable := "não"
		if x.Comparable {
			comparable = "sim"
		}
		out.add(c.From, c.To, money(&c.OpeningCents), money(&c.PurchasesCents), money(&c.ClosingCents), money(&x.RealCostCents),
			money(&x.RevenueCents), percent(x.RealBps), money(x.TheoreticalCents), percent(x.TheoreticalBps), comparable, strconv.Itoa(c.Revision), "contagem manual")
	}
	return nil
}

func draftDocument(ctx context.Context, tx pgx.Tx) (catalog.Document, error) {
	v, err := catalog.Draft(ctx, tx)
	return v.Document, err
}
