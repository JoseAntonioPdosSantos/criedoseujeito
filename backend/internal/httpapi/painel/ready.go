package painel

import (
	"net/http"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/product"
)

// readyView is the shop's screen of the day.
type readyView struct {
	ordering.ReadyDay
	Items     []ordering.ReadyStock `json:"items"`
	Allergens []string              `json:"allergens"` // the codes an item can declare
	// Suggestions are the shop's own flavours by size, to start an item from.
	Suggestions []ordering.ReadyItem `json:"suggestions"`
}

func (s *server) readyScreen(w http.ResponseWriter, r *http.Request, p identity.Principal, action string, change func(pgx.Tx) error) {
	out := readyView{Allergens: catalog.Allergens, Suggestions: []ordering.ReadyItem{}}
	err := s.shopTx(r, p, action, func(tx pgx.Tx) (err error) {
		if change != nil {
			if err := change(tx); err != nil {
				return err
			}
		}
		now := time.Now()
		if out.ReadyDay, err = ordering.Today(r.Context(), tx, now); err != nil {
			return err
		}
		if out.Items, err = ordering.Stock(r.Context(), tx, now); err != nil {
			return err
		}
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		out.Suggestions = suggestions(draft.Document.ProductTypes)
		return nil
	})
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// suggestions lists each option the shop prices by size, in each size it makes.
func suggestions(types []product.Type) []ordering.ReadyItem {
	out := []ordering.ReadyItem{}
	for _, t := range types {
		sizes := map[string]string{}
		for _, a := range t.Attributes {
			if a.Interaction == product.Size && a.Active {
				for _, o := range a.ActiveOptions() {
					if !o.ByWeight {
						sizes[o.ID] = o.Name
					}
				}
			}
		}
		if !t.Active {
			continue
		}
		for _, a := range t.Attributes {
			for _, o := range a.ActiveOptions() {
				for _, column := range t.SizeColumns() {
					price, made := o.Prices[column]
					if o.Charge != product.BySize || !made || price.Cents == nil || sizes[column] == "" || len(out) >= 200 {
						continue
					}
					out = append(out, ordering.ReadyItem{Name: t.Name + " " + o.Name + " (" + sizes[column] + ")",
						PriceCents: *price.Cents, Contains: slices.Clone(o.Contains), MayContain: slices.Clone(o.MayContain)})
				}
			}
		}
	}
	return out
}

func (s *server) getReady(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	s.readyScreen(w, r, p, "", nil)
}

func (s *server) putReadyDay(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in ordering.ReadyDay
	if !comum.Decode(w, r, &in) {
		return
	}
	s.readyScreen(w, r, p, "READY_DAY_UPDATED", func(tx pgx.Tx) error {
		return ordering.SaveDay(r.Context(), tx, in, time.Now())
	})
}

func (s *server) moveReadyStock(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ItemID string `json:"itemId"`
		Delta  int    `json:"delta"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	in.Delta = min(max(in.Delta, -10000), 10000)
	s.readyScreen(w, r, p, "READY_STOCK_UPDATED", func(tx pgx.Tx) error {
		return ordering.Move(r.Context(), tx, in.ItemID, in.Delta, time.Now())
	})
}

func (s *server) repeatReady(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	s.readyScreen(w, r, p, "READY_STOCK_UPDATED", func(tx pgx.Tx) error {
		return ordering.Repeat(r.Context(), tx, time.Now())
	})
}

func (s *server) saveReadyItem(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Name       string   `json:"name"`
		PriceCents int64    `json:"priceCents"`
		Contains   []string `json:"contains"`
		MayContain []string `json:"mayContain"`
		Reviewed   bool     `json:"reviewed"`
		Archived   bool     `json:"archived"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	item := ordering.ReadyItem{ID: r.PathValue("id"), Name: in.Name, PriceCents: in.PriceCents, Contains: in.Contains, MayContain: in.MayContain}
	s.readyScreen(w, r, p, "READY_ITEM_SAVED", func(tx pgx.Tx) error {
		_, err := ordering.SaveItem(r.Context(), tx, item, in.Reviewed, in.Archived)
		return err
	})
}
