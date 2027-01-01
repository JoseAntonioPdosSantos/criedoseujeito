package growth

import (
	"context"
	"fmt"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/scheduling"
)

// Opportunity is something the shop may want to act on. It carries counts and product names, never people.
type Opportunity struct {
	Kind   string `json:"kind"`
	Title  string `json:"title"`
	Detail string `json:"detail"`
}

// Opportunities reads the shop of the transaction. Each is a fact of its own data, with no promise of result.
func Opportunities(ctx context.Context, tx pgx.Tx, now time.Time) ([]Opportunity, error) {
	out := []Opportunity{}
	add := func(kind, title, format string, args ...any) {
		out = append(out, Opportunity{kind, title, fmt.Sprintf(format, args...)})
	}
	s, err := scheduling.Get(ctx, tx)
	if err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `SELECT DISTINCT day::text FROM customer_order WHERE status IN ('ENVIADO', 'CONFIRMADO') AND day > $1::date`, now)
	if err != nil {
		return nil, err
	}
	taken, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	idle := 0
	for i := 1; i <= 14; i++ {
		d := now.AddDate(0, 0, i)
		key := d.Format(scheduling.DateLayout)
		if s.Days[d.Weekday()] && !slices.Contains(s.Blocked, key) && !slices.Contains(taken, key) {
			idle++
		}
	}
	if idle > 0 {
		add("IDLE_DAYS", "Dias sem encomenda", "%d dia(s) de produção sem pedido nos próximos 14.", idle)
	}
	var quotes, unanswered, away int
	if err := tx.QueryRow(ctx, `SELECT
		  (SELECT count(*) FROM commerce_quote WHERE status <> 'CONFIRMED' AND created_at > $1::timestamptz - interval '30 days'),
		  (SELECT count(*) FROM review WHERE status = 'PUBLISHED' AND reply = ''),
		  (SELECT count(*) FROM (SELECT l.account_id FROM customer_order o JOIN customer_link l ON l.tenant_id = o.tenant_id AND l.id = o.link_id
		     WHERE o.status = 'CONFIRMADO' AND l.account_id IS NOT NULL GROUP BY l.account_id
		     HAVING max(o.created_at) < $1::timestamptz - make_interval(days => $2)) x)`, now, awayDays).Scan(&quotes, &unanswered, &away); err != nil {
		return nil, err
	}
	if quotes > 0 {
		add("QUOTES", "Cotações sem pedido", "%d cotação(ões) montada(s) nos últimos 30 dias não virou(aram) pedido.", quotes)
	}
	if away >= Smallest {
		add("AWAY", "Clientes que não voltaram", "%d cliente(s) sem pedido há mais de %d dias.", away, awayDays)
	}
	if unanswered > 0 {
		add("REVIEWS", "Avaliações sem resposta", "%d avaliação(ões) publicada(s) sem resposta.", unanswered)
	}
	v, err := catalog.Published(ctx, tx)
	if err == nil {
		rows, err := tx.Query(ctx, `SELECT DISTINCT e->>'title' FROM customer_order o, jsonb_array_elements(coalesce(o.snapshot->'extras', '[]')) e
			WHERE o.created_at > $1::timestamptz - interval '60 days' AND o.status IN ('ENVIADO', 'CONFIRMADO')`, now)
		if err != nil {
			return nil, err
		}
		sold, err := pgx.CollectRows(rows, pgx.RowTo[string])
		if err != nil {
			return nil, err
		}
		unsold := []string{}
		for _, t := range v.Document.ProductTypes {
			if t.Active && !slices.ContainsFunc(sold, func(title string) bool { return strings.Contains(title, t.Name) }) && len(unsold) < 5 {
				unsold = append(unsold, t.Name)
			}
		}
		if len(unsold) > 0 && len(sold) > 0 {
			add("UNSOLD", "Produtos sem pedido", "Sem pedido nos últimos 60 dias: %s.", strings.Join(unsold, ", "))
		}
	}
	for _, d := range Dates(now, 45) {
		add("DATE", d.Name, "%s, daqui a %d dia(s).", d.Day.Format("02/01"), int(d.Day.Sub(midnight(now)).Hours()/24))
	}
	return out, nil
}

// Date is a commemorative date of the Brazilian calendar.
type Date struct {
	Name string
	Day  time.Time
}

func midnight(t time.Time) time.Time {
	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, time.UTC)
}

// easter is the Sunday of Easter of a year (anonymous Gregorian computus).
func easter(y int) time.Time {
	a, b, c := y%19, y/100, y%100
	h := (19*a + b - b/4 - (b-(b+8)/25+1)/3 + 15) % 30
	l := (32 + 2*(b%4) + 2*(c/4) - h - c%4) % 7
	m := (a + 11*h + 22*l) / 451
	return time.Date(y, time.Month((h+l-7*m+114)/31), (h+l-7*m+114)%31+1, 0, 0, 0, 0, time.UTC)
}

func sunday(y int, m time.Month, nth int) time.Time {
	first := time.Date(y, m, 1, 0, 0, 0, 0, time.UTC)
	return first.AddDate(0, 0, (7-int(first.Weekday()))%7+7*(nth-1))
}

// Dates are those between tomorrow and the horizon.
func Dates(now time.Time, horizon int) []Date {
	today := midnight(now)
	out := []Date{}
	for y := today.Year(); y <= today.Year()+1; y++ {
		day := func(m time.Month, d int) time.Time { return time.Date(y, m, d, 0, 0, 0, 0, time.UTC) }
		for _, d := range []Date{{"Dia Internacional da Mulher", day(3, 8)}, {"Páscoa", easter(y)}, {"Dia das Mães", sunday(y, 5, 2)},
			{"Dia dos Namorados", day(6, 12)}, {"Dia dos Pais", sunday(y, 8, 2)}, {"Dia das Crianças", day(10, 12)}, {"Natal", day(12, 25)}} {
			if d.Day.After(today) && !d.Day.After(today.AddDate(0, 0, horizon)) {
				out = append(out, d)
			}
		}
	}
	slices.SortFunc(out, func(a, b Date) int { return a.Day.Compare(b.Day) })
	return out
}
