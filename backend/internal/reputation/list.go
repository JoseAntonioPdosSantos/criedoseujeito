package reputation

import (
	"context"
	"encoding/json"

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
		ORDER BY created_at DESC, id LIMIT $5 + 1 OFFSET $7`,
		status, f.Origin, scope, f.Product, PageSize, f.All, max(f.Page, 0)*PageSize)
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
