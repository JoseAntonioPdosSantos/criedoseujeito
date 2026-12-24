package reputation

import (
	"context"
	"criedoseujeito/api/internal/safety"
	"encoding/json"
	"time"

	"github.com/jackc/pgx/v5"
)

// Numbers are the count and the average of a set of reviews.
type Numbers struct {
	Count   int     `json:"count"`
	Average float64 `json:"average"`
}

// Summary keeps the two origins apart besides the total.
type Summary struct {
	Numbers
	Distribution [5]int  `json:"distribution"` // one star first
	Linked       Numbers `json:"linked"`       // tied to an order
	External     Numbers `json:"external"`
}

// Summarize counts the published reviews of the shop (product ""), or of a product.
func Summarize(ctx context.Context, tx pgx.Tx, product string) (s Summary, err error) {
	rows, err := tx.Query(ctx, `SELECT origin, rating, count(*) FROM review
		WHERE status = 'PUBLISHED' AND CASE WHEN $1 = '' THEN scope = 'SHOP' ELSE scope = 'PRODUCT' AND product_id = $1 END
		GROUP BY origin, rating`, product)
	if err != nil {
		return s, err
	}
	var origin string
	var rating, n int
	var sum, linked, external int
	_, err = pgx.ForEachRow(rows, []any{&origin, &rating, &n}, func() error {
		s.Count += n
		sum += rating * n
		s.Distribution[rating-1] += n
		if origin == "ORDER" {
			s.Linked.Count += n
			linked += rating * n
		} else {
			s.External.Count += n
			external += rating * n
		}
		return nil
	})
	avg := func(sum, n int) float64 {
		if n == 0 {
			return 0
		}
		return float64(int(float64(sum)/float64(n)*10+0.5)) / 10
	}
	s.Average, s.Linked.Average, s.External.Average = avg(sum, s.Count), avg(linked, s.Linked.Count), avg(external, s.External.Count)
	return s, err
}

// Filter of a list.
type Filter struct {
	Product string
	Origin  string // "", ORDER or EXTERNAL
	Status  string // "" means published
	All     bool   // every status: the shop's own list and the platform's
	Rating  int    // 0: any
	Days    int    // only the last days; 0: always
	Waiting bool   // published and without an answer of the shop
	Page    int
}

// PageSize of the lists.
const PageSize = 10

// List reads a page of reviews, newest first, and says whether there are more.
func List(ctx context.Context, tx pgx.Tx, f Filter) ([]Review, bool, error) {
	status := f.Status
	if status == "" && !f.All {
		status = Published
	}
	scope := "SHOP"
	if f.Product != "" {
		scope = "PRODUCT"
	}
	rows, err := tx.Query(ctx, `SELECT r.id::text, scope, origin, verified, product_id, product_name, options, rating, aspects, comment,
		  display_name, channel, status, moderation_note, reply, replied_at, created_at,
		  (SELECT count(*) FROM review_report p WHERE p.review_id = r.id)
		FROM review r WHERE ($1 = '' OR status = $1) AND ($2 = '' OR origin = $2)
		  AND ($6 OR scope = $3) AND ($4 = '' OR product_id = $4)
		  AND ($8 = 0 OR rating = $8) AND ($9 = 0 OR created_at > now() - make_interval(days => $9))
		  AND (NOT $10 OR status = 'PUBLISHED' AND reply = '')
		ORDER BY created_at DESC, id LIMIT $5 + 1 OFFSET $7`,
		status, f.Origin, scope, f.Product, PageSize, f.All, max(f.Page, 0)*PageSize, f.Rating, f.Days, f.Waiting)
	if err != nil {
		return nil, false, err
	}
	out := []Review{}
	var r Review
	var options, aspects []byte
	_, err = pgx.ForEachRow(rows, []any{&r.ID, &r.Scope, &r.Origin, &r.Verified, &r.ProductID, &r.ProductName, &options, &r.Rating, &aspects, &r.Comment,
		&r.Name, &r.Channel, &r.Status, &r.Note, &r.Reply, &r.RepliedAt, &r.CreatedAt, &r.Reports}, func() error {
		item := r
		item.Options, item.Aspects = nil, Aspects{}
		if err := json.Unmarshal(options, &item.Options); err != nil {
			return err
		}
		if err := json.Unmarshal(aspects, &item.Aspects); err != nil {
			return err
		}
		out = append(out, item)
		return nil
	})
	if len(out) > PageSize {
		return out[:PageSize], true, err
	}
	return out, false, err
}

// Public strips what only the shop and the platform see.
func Public(list []Review) []Review {
	for i := range list {
		list[i].Status, list[i].Note, list[i].Reports = "", "", 0
	}
	return list
}

// ProductNumbers counts the published reviews of each product.
func ProductNumbers(ctx context.Context, tx pgx.Tx) (map[string]Numbers, error) {
	rows, err := tx.Query(ctx, `SELECT product_id, count(*), round(avg(rating), 1)::float8 FROM review
		WHERE status = 'PUBLISHED' AND scope = 'PRODUCT' AND product_id <> '' GROUP BY product_id`)
	if err != nil {
		return nil, err
	}
	out := map[string]Numbers{}
	var id string
	var n Numbers
	_, err = pgx.ForEachRow(rows, []any{&id, &n.Count, &n.Average}, func() error { out[id] = n; return nil })
	return out, err
}

// ProductLine is how one product is doing: the plain average of its published reviews.
type ProductLine struct {
	ID      string  `json:"id"`
	Name    string  `json:"name"`
	Count   int     `json:"count"`
	Average float64 `json:"average"`
	Low     int     `json:"low"` // of 3 stars or less: where to look first
}

// Month of the shop's published reviews, shop scope.
type Month struct {
	Month   string  `json:"month"` // 2026-12
	Count   int     `json:"count"`
	Average float64 `json:"average"`
}

// Insights is what the shop reads to get better.
type Insights struct {
	Products []ProductLine `json:"products"` // best first
	Months   []Month       `json:"months"`   // the last twelve with reviews, oldest first
	Waiting  int           `json:"waiting"`  // published without an answer
}

// Study counts the insights of the shop.
func Study(ctx context.Context, tx pgx.Tx) (Insights, error) {
	out := Insights{Products: []ProductLine{}, Months: []Month{}}
	rows, err := tx.Query(ctx, `SELECT product_id, max(product_name), count(*), round(avg(rating), 1)::float8, count(*) FILTER (WHERE rating <= 3)
		FROM review WHERE status = 'PUBLISHED' AND scope = 'PRODUCT' AND product_id <> '' GROUP BY product_id ORDER BY avg(rating) DESC, count(*) DESC, product_id LIMIT 50`)
	if err != nil {
		return out, err
	}
	var p ProductLine
	if _, err := pgx.ForEachRow(rows, []any{&p.ID, &p.Name, &p.Count, &p.Average, &p.Low}, func() error { out.Products = append(out.Products, p); return nil }); err != nil {
		return out, err
	}
	rows, err = tx.Query(ctx, `SELECT * FROM (SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM') AS month, count(*), round(avg(rating), 1)::float8
		FROM review WHERE status = 'PUBLISHED' AND scope = 'SHOP' GROUP BY 1 ORDER BY 1 DESC LIMIT 12) m ORDER BY 1`)
	if err != nil {
		return out, err
	}
	var m Month
	if _, err := pgx.ForEachRow(rows, []any{&m.Month, &m.Count, &m.Average}, func() error { out.Months = append(out.Months, m); return nil }); err != nil {
		return out, err
	}
	err = tx.QueryRow(ctx, `SELECT count(*) FROM review WHERE status = 'PUBLISHED' AND reply = ''`).Scan(&out.Waiting)
	return out, err
}

// Seals are the facts about who sells that the public may read, each with its own meaning. None is a promise.
func Seals(ctx context.Context, tx pgx.Tx) ([]string, error) {
	out := []string{}
	var identity, phone bool
	var checked *time.Time
	err := tx.QueryRow(ctx, `SELECT t.identity_proved_at IS NOT NULL,
		  EXISTS (SELECT 1 FROM membership m JOIN account_identity i ON i.user_id = m.user_id WHERE m.tenant_id = t.id AND m.role = 'OWNER' AND m.status = 'ACTIVE' AND i.phone_verified_at IS NOT NULL),
		  CASE WHEN t.kind = 'PJ' THEN (SELECT fetched_at FROM (SELECT fetched_at, status FROM company_snapshot WHERE cnpj = (SELECT cnpj FROM company_claim WHERE tenant_id = t.id)
		    ORDER BY fetched_at DESC LIMIT 1) c
		    WHERE c.status = 'ATIVA' AND c.fetched_at > $1) END
		FROM tenant t WHERE t.id = `+thisShop, time.Now().Add(-safety.StaleAfter)).Scan(&identity, &phone, &checked)
	if err != nil {
		return out, err
	}
	if identity {
		out = append(out, "Identidade verificada")
	}
	if checked != nil {
		out = append(out, "CNPJ ativo, consultado em "+checked.UTC().Format("02/01/2006"))
	}
	if phone {
		out = append(out, "Contato confirmado")
	}
	return out, nil
}
