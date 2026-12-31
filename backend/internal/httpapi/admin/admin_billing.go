package admin

import (
	"criedoseujeito/api/internal/contracts"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/billing"
	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

// Gestão comercial: a plataforma lê assinatura, pagamentos e totais diários.
// Nunca lê pedidos nem dados de clientes (ver decisão 0012).

const dateLayout = "2006-01-02"

func (s *server) uuidProblem(w http.ResponseWriter, r *http.Request, err error) bool {
	if strings.Contains(err.Error(), "invalid input syntax for type uuid") {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return true
	}
	return false
}

// adminSummary: situação de cobrança de todas as empresas, receita mensal
// prevista e as vendas dos últimos 30 dias, dia a dia.
func (s *server) adminSummary(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	out := struct {
		Billing    map[string]int `json:"billing"`
		MonthlyCts int64          `json:"monthlyCents"`
		Orders30   int            `json:"orders30"`
		Confirmed  int            `json:"confirmed30"`
		Sold30     int64          `json:"soldCents30"`
		Days       []dayTotal     `json:"days"`
	}{Billing: map[string]int{}, Days: []dayTotal{}}
	rows, err := s.Pool.Query(r.Context(), `
		SELECT b.billing, count(*), coalesce(sum(b.price_cents) FILTER (WHERE b.billing IN ('EM_DIA', 'EM_ATRASO')), 0)
		FROM `+billing.Source("$1")+` b JOIN tenant t ON t.id = b.tenant_id WHERE t.status <> 'ENCERRADA' AND t.erased_at IS NULL GROUP BY 1`, clock.Today())
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	defer rows.Close()
	for rows.Next() {
		var k string
		var n int
		var cents int64
		if err := rows.Scan(&k, &n, &cents); err != nil {
			s.Fail(w, r, err)
			return
		}
		out.Billing[k] = n
		out.MonthlyCts += cents
	}
	if rows.Err() != nil {
		s.Fail(w, r, rows.Err())
		return
	}
	days, err := s.dailySeries(r, "")
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	out.Days = days
	for _, d := range days {
		out.Orders30 += d.Orders
		out.Confirmed += d.Confirmed
		out.Sold30 += d.Cents
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

type paymentRow struct {
	At     time.Time `json:"at"`
	Cents  int64     `json:"amountCents"`
	Months int       `json:"months"`
	Until  string    `json:"paidUntil"`
	Note   string    `json:"note"`
}

type dayTotal struct {
	Day       string `json:"day"`
	Orders    int    `json:"orders"`
	Confirmed int    `json:"confirmed"`
	Cents     int64  `json:"soldCents"`
}

// dailySeries returns the last 30 days (empty days included) for one shop or,
// with an empty id, for the whole platform.
func (s *server) dailySeries(r *http.Request, shop string) ([]dayTotal, error) {
	rows, err := s.Pool.Query(r.Context(), `
		SELECT to_char(g, 'YYYY-MM-DD'), coalesce(sum(d.orders), 0)::int, coalesce(sum(d.confirmed), 0)::int,
		       coalesce(sum(d.confirmed_cents), 0)::bigint
		FROM generate_series($2::date - 29, $2::date, interval '1 day') g
		LEFT JOIN shop_daily d ON d.day = g::date AND ($1 = '' OR d.tenant_id = $1::uuid)
		GROUP BY g ORDER BY g`, shop, clock.Today())
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []dayTotal{}
	for rows.Next() {
		var d dayTotal
		if err := rows.Scan(&d.Day, &d.Orders, &d.Confirmed, &d.Cents); err != nil {
			return nil, err
		}
		out = append(out, d)
	}
	return out, rows.Err()
}

// adminShopDetail: assinatura, últimos pagamentos e vendas diárias de uma empresa.
func (s *server) adminShopDetail(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	id := r.PathValue("id")
	var out struct {
		Billing     string       `json:"billing"`
		Plan        string       `json:"plan"`
		PlanCode    string       `json:"planCode"`
		PlanVersion int          `json:"planVersion"`
		PlanLatest  int          `json:"planLatestVersion"`
		Limits      plans.Limits `json:"limits"`
		PriceCents  int          `json:"priceCents"`
		State       string       `json:"state"`
		PeriodEnd   string       `json:"periodEnd"`
		GraceDays   int          `json:"graceDays"`
		Payments    []paymentRow `json:"payments"`
		Days        []dayTotal   `json:"days"`
	}
	out.Payments = []paymentRow{}
	var rawLimits []byte
	err := s.Pool.QueryRow(r.Context(), `
		SELECT b.billing, b.plan, b.price_cents, b.state, to_char(b.period_end, 'YYYY-MM-DD'), b.grace_days,
		       p.code, v.version, v.limits, (SELECT max(version) FROM plan_version WHERE plan_id = p.id)
		FROM `+billing.Source("$2")+` b JOIN subscription s ON s.tenant_id = b.tenant_id
		JOIN plan_version v ON v.id = s.plan_version_id JOIN plan p ON p.id = v.plan_id
		WHERE b.tenant_id = $1::uuid`, id, clock.Today()).
		Scan(&out.Billing, &out.Plan, &out.PriceCents, &out.State, &out.PeriodEnd, &out.GraceDays, &out.PlanCode, &out.PlanVersion, &rawLimits, &out.PlanLatest)
	if err == nil {
		err = json.Unmarshal(rawLimits, &out.Limits)
	}
	if err != nil {
		if s.uuidProblem(w, r, err) {
			return
		}
		if errors.Is(err, pgx.ErrNoRows) {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
			return
		}
		s.Fail(w, r, err)
		return
	}
	rows, err := s.Pool.Query(r.Context(), `
		SELECT created_at, amount_cents, months, to_char(paid_until, 'YYYY-MM-DD'), note
		FROM payment WHERE tenant_id = $1::uuid ORDER BY created_at DESC LIMIT 12`, id)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	defer rows.Close()
	for rows.Next() {
		var p paymentRow
		if err := rows.Scan(&p.At, &p.Cents, &p.Months, &p.Until, &p.Note); err != nil {
			s.Fail(w, r, err)
			return
		}
		out.Payments = append(out.Payments, p)
	}
	if rows.Err() != nil {
		s.Fail(w, r, rows.Err())
		return
	}
	if out.Days, err = s.dailySeries(r, id); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// adminPayment records a payment made by a shop and moves its due date.
func (s *server) adminPayment(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		AmountCents int64
		Months      int
		Note        string
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	in.Note = strings.TrimSpace(in.Note)
	switch {
	case in.Months < 1 || in.Months > 24:
		s.FieldProblem(w, r, "months", "Informe de 1 a 24 meses.")
		return
	case in.AmountCents < 0 || in.AmountCents > 100_000_000:
		s.FieldProblem(w, r, "amountCents", "Valor inválido.")
		return
	case len([]rune(in.Note)) > 200:
		s.FieldProblem(w, r, "note", "Use até 200 caracteres.")
		return
	}
	var until string
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		until, err = billing.RecordPayment(r.Context(), tx, r.PathValue("id"), in.AmountCents, in.Months, in.Note, a.UserID)
		return err
	})
	switch {
	case errors.Is(err, billing.ErrNoShop):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return
	case err != nil:
		if !s.uuidProblem(w, r, err) {
			s.Fail(w, r, err)
		}
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"periodEnd": until})
}

// adminSubscription sets plan, price, state and due date by hand.
func (s *server) adminSubscription(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		PlanCode     string
		MoveToLatest bool
		PriceCents   int
		State        string
		PeriodEnd    string
		GraceDays    int
		Cycle        string
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	in.PlanCode = strings.TrimSpace(in.PlanCode)
	end, endErr := time.Parse(dateLayout, in.PeriodEnd)
	switch {
	case in.PlanCode == "" || len(in.PlanCode) > 40:
		s.FieldProblem(w, r, "planCode", "Escolha o plano.")
		return
	case in.PriceCents < 0 || in.PriceCents > 100_000_000:
		s.FieldProblem(w, r, "priceCents", "Valor inválido.")
		return
	case in.State != "TESTE" && in.State != "PAGA" && in.State != "CANCELADA":
		s.FieldProblem(w, r, "state", "Use TESTE, PAGA ou CANCELADA.")
		return
	case in.Cycle != "" && in.Cycle != contracts.Monthly && in.Cycle != contracts.Annual:
		s.FieldProblem(w, r, "cycle", "Use mensal ou anual.")
		return
	case endErr != nil:
		s.FieldProblem(w, r, "periodEnd", "Informe a data de vencimento.")
		return
	case in.GraceDays < 0 || in.GraceDays > 90:
		s.FieldProblem(w, r, "graceDays", "Carência de 0 a 90 dias.")
		return
	}
	// What the shop uses is read as the shop; the change is written as the platform.
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var used plans.Usage
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) (err error) {
		used, err = plans.UsageOf(r.Context(), tx, id)
		return err
	})
	if errors.Is(err, pgx.ErrNoRows) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if list, err := s.WhatsApp.List(r.Context(), id); err == nil {
		used.WhatsApp = len(list)
	}
	err = db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		// The price of a contract stays protected: raising it goes through a programmed change.
		c, err := contracts.Get(r.Context(), tx, id, true)
		if err != nil && !errors.Is(err, contracts.ErrNone) {
			return err
		}
		if t := c.Term; err == nil && t.Cycle != contracts.None && t.ProtectedUntil != nil && *t.ProtectedUntil > clock.Today() {
			cycle := in.Cycle
			if cycle == "" {
				cycle = t.Cycle
			}
			if contracts.MonthlyCents(cycle, in.PriceCents) > contracts.MonthlyCents(t.Cycle, t.PriceCents) {
				return &contracts.Refusal{Code: "PRICE_PROTECTED", Message: "O preço desta loja está protegido até " + *t.ProtectedUntil + ". Programe o reajuste em Renovações."}
			}
		}
		if err := plans.Assign(r.Context(), tx, id, plans.Subscription{Cycle: in.Cycle, PlanCode: in.PlanCode, MoveToLatest: in.MoveToLatest,
			PriceCents: in.PriceCents, State: in.State, PeriodEnd: end.Format(dateLayout), GraceDays: in.GraceDays}, used); err != nil {
			return err
		}
		_, err = contracts.Sync(r.Context(), tx, id, "PLATFORM", a.UserID, clock.Today())
		return err
	})
	var smaller *plans.Downgrade
	var refusal *contracts.Refusal
	switch {
	case errors.As(err, &refusal):
		comum.Problem(w, r, http.StatusConflict, refusal.Code, refusal.Message)
	case errors.As(err, &smaller):
		comum.Problem(w, r, http.StatusConflict, "PLAN_DOWNGRADE", smaller.Error())
	case err == nil:
		w.WriteHeader(http.StatusNoContent)
	case errors.Is(err, plans.ErrNoShop):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
	case errors.Is(err, plans.ErrUnknown):
		s.FieldProblem(w, r, "planCode", "Plano não encontrado.")
	case s.planProblem(w, r, err):
	case s.uuidProblem(w, r, err):
	default:
		s.Fail(w, r, err)
	}
}
