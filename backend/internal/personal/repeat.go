package personal

import (
	"context"
	"errors"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/pricing"
)

// Again is one product of an old order as it would be today.
type Again struct {
	Title     string `json:"title"`
	ThenCents int64  `json:"thenCents"`
	NowCents  int64  `json:"nowCents"`
	Available bool   `json:"available"`
	Partial   bool   `json:"partial"`
	Reason    string `json:"reason,omitempty"`
}

// Repeat compares an old order with the menu of today. It makes nothing: the order is sent in the shop, by the
// usual way, where price and date are worked out again.
type Repeat struct {
	Items     []Again `json:"items"`
	ThenCents int64   `json:"thenCents"`
	NowCents  int64   `json:"nowCents"`
	Changed   bool    `json:"changed"`
	Available bool    `json:"available"`
}

// Compare works out, in the shop's transaction, the lines of an order against its published menu.
func Compare(ctx context.Context, tx pgx.Tx, o ordering.Order) (Repeat, error) {
	out := Repeat{Items: []Again{}, Available: true}
	lines := o.Snapshot.Lines
	if len(lines) == 0 || len(lines) != len(o.Snapshot.Extras) {
		out.Available = false
		return out, nil
	}
	v, err := catalog.Published(ctx, tx)
	if errors.Is(err, catalog.ErrNotPublished) {
		out.Available = false
		return out, nil
	}
	if err != nil {
		return out, err
	}
	for i, line := range lines {
		then := o.Snapshot.Extras[i]
		item := Again{Title: then.Title, ThenCents: then.Total}
		doc := v.Document
		quote, err := pricing.ComputeCart(&doc, pricing.Cart{Extras: []pricing.ExtraSelection{line}})
		var choice *pricing.ChoiceError
		switch {
		case errors.As(err, &choice):
			item.Reason = choice.Message
		case err != nil:
			return out, err
		case !quote.Complete:
			item.Reason = "Falta escolher: " + strings.Join(quote.Missing, "; ")
		default:
			item.Available, item.NowCents, item.Partial = true, quote.Extras[0].Total, quote.Extras[0].Partial
		}
		out.ThenCents += item.ThenCents
		out.NowCents += item.NowCents
		out.Available = out.Available && item.Available
		out.Changed = out.Changed || !item.Available || item.NowCents != item.ThenCents
		out.Items = append(out.Items, item)
	}
	return out, nil
}
