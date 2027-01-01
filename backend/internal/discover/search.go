package discover

// The one ranking of the search, used by the public page, its API and the assistants' tools. It is explained to
// whoever searches (Criteria) and nothing paid or secret enters it: no plan, no cost, no sales.

import (
	"cmp"
	"context"
	"crypto/sha256"
	"errors"
	"math"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/scheduling"
)

// Criteria says, in the reader's words, how the results are ordered.
const Criteria = "Primeiro quem é do seu bairro ou entrega nele; depois a proximidade, quando informada; depois a nota das avaliações de pedidos " +
	"(poucas avaliações pesam pouco, e loja nova começa no meio); no empate, uma ordem que muda a cada dia. Nenhuma posição é paga."

const (
	PageSize    = 20
	MaxPageSize = 50
	// candidates is how many shops of a city one search reads. Beyond it the daily order decides who is read.
	candidates = 200
	// maxOffset bounds a page asked for: far beyond the products of the shops one search reads.
	maxOffset   = candidates * 100
	perShop     = 3
	priorRating = 4.0
	priorWeight = 5.0
)

// ProductCriteria completes Criteria where the results are listed product by product.
const ProductCriteria = "Nos produtos, as lojas entram nessa mesma ordem, um produto de cada por vez, na ordem do cardápio de cada uma."

// Query is what is searched. The city is required, unless Anywhere.
type Query struct {
	City, State, District string
	// Date is YYYY-MM-DD; only shops with room for a product that matches remain.
	Date string
	Text string
	// AnyWord matches a product with any of the words; by default all are asked.
	AnyWord     bool
	Category    string
	BudgetCents *int64
	// OnRequest keeps only products priced with each customer; Customizable, only those with choices to make.
	OnRequest, Customizable bool
	// Anywhere lets the city be left blank, to search the shops of every city. The public page asks for it; the API
	// and the assistants' tools keep asking for the city.
	Anywhere bool
	// Modality is "retirada", "entrega" or empty.
	Modality string
	// Avoid are allergen keys: products declaring any of them on any option leave the results.
	Avoid               []string
	Latitude, Longitude *float64
	Limit               int
	Cursor              string
}

// Result is a shop with the products of it that match.
type Result struct {
	Shop     Shop      `json:"loja"`
	Products []Product `json:"produtos"`
	// Delivery is set when the district asked is one the shop delivers to; a nil fee is agreed with the shop.
	Delivery   *Zone    `json:"entrega_no_bairro,omitempty"`
	DistanceKm *float64 `json:"distancia_aproximada_km,omitempty"`

	near  int
	score float64
	tie   [32]byte
	// offered are the products that fit apart from the category: what the category choices are made of.
	offered []Product
}

// Offer is one product of a shop in the search.
type Offer struct {
	Shop     Shop    `json:"loja"`
	Product  Product `json:"produto"`
	Delivery *Zone   `json:"entrega_no_bairro,omitempty"`
}

// Category is a heading with something on offer for the rest of the search; the photo is of one of its products.
type Category struct {
	Name      string
	PhotoSlug string
	PhotoID   string
}

// Window is what the public page shows of one search: the same shops in the same order, seen as products or as shops.
type Window struct {
	Offers     []Offer
	Shops      []Result
	Categories []Category
	Total      int
	Next       string
	Partial    bool
}

// Page is a page of results.
type Page struct {
	Results []Result `json:"resultados"`
	Total   int      `json:"total"`
	Next    string   `json:"proximo_cursor,omitempty"`
	// Partial says the city has more shops than one search reads.
	Partial bool `json:"parcial,omitempty"`
}

func (q Query) check() (Query, time.Time, int, error) {
	var day time.Time
	q.City, q.State = CityKey(q.City), strings.ToUpper(strings.TrimSpace(q.State))
	q.District, q.Text, q.Category = Fold(q.District), Fold(q.Text), Fold(q.Category)
	switch {
	case q.City == "" && !q.Anywhere:
		return q, day, 0, &FieldError{"cidade", "Informe a cidade."}
	case len(q.State) != 0 && len(q.State) != 2:
		return q, day, 0, &FieldError{"uf", "O estado tem duas letras."}
	case len(q.Text) > 80 || len(q.District) > 80 || len(q.Category) > 60:
		return q, day, 0, &FieldError{"texto", "Texto longo demais."}
	case q.Modality != "" && q.Modality != "retirada" && q.Modality != "entrega":
		return q, day, 0, &FieldError{"modalidade", "Escolha retirada ou entrega."}
	case q.BudgetCents != nil && (*q.BudgetCents <= 0 || *q.BudgetCents > 100_000_000):
		return q, day, 0, &FieldError{"orcamento", "Informe um valor positivo."}
	case (q.Latitude == nil) != (q.Longitude == nil),
		q.Latitude != nil && !(math.Abs(*q.Latitude) <= 90 && math.Abs(*q.Longitude) <= 180):
		return q, day, 0, &FieldError{"posicao", "Posição inválida."}
	case len(q.Avoid) > len(catalog.Allergens) || slices.ContainsFunc(q.Avoid, func(a string) bool { return !slices.Contains(catalog.Allergens, a) }):
		return q, day, 0, &FieldError{"evitar", "Alergênico desconhecido."}
	}
	if q.Date != "" {
		var err error
		if day, err = time.Parse(scheduling.DateLayout, q.Date); err != nil {
			return q, day, 0, &FieldError{"data", "Use uma data válida."}
		}
	}
	offset := 0
	if q.Cursor != "" {
		n, err := strconv.Atoi(q.Cursor)
		if err != nil || n < 0 || n > maxOffset {
			return q, day, 0, &FieldError{"cursor", "Página inválida."}
		}
		offset = n
	}
	if q.Limit <= 0 {
		q.Limit = PageSize
	}
	q.Limit = min(q.Limit, MaxPageSize)
	// A district's name says nothing without its city.
	if q.City == "" {
		q.District = ""
	}
	return q, day, offset, nil
}

// Matches are the products of a loaded shop that fit what was asked, apart from the date.
func (q Query) Matches(l Loaded) []Product {
	words := strings.Fields(q.Text)
	shop := Fold(l.Shop.Name)
	out := []Product{}
	for _, p := range l.Products {
		text := shop + " " + Fold(p.Name+" "+p.Category+" "+p.Summary)
		has := func(w string) bool { return strings.Contains(text, w) }
		switch {
		case q.Category != "" && Fold(p.Category) != q.Category,
			!q.AnyWord && slices.ContainsFunc(words, func(w string) bool { return !has(w) }),
			q.AnyWord && len(words) > 0 && !slices.ContainsFunc(words, has),
			// An unknown price is not within any budget.
			q.BudgetCents != nil && (p.floor == nil || *p.floor > *q.BudgetCents),
			q.OnRequest && !p.OnRequest,
			q.Customizable && !p.Customizable,
			len(q.Avoid) > 0 && (p.Unreviewed > 0 || slices.ContainsFunc(q.Avoid, func(a string) bool {
				return slices.Contains(p.Contains, a) || slices.Contains(p.MayContain, a)
			})):
			continue
		}
		out = append(out, p)
	}
	return out
}

func distanceKm(lat1, lon1, lat2, lon2 float64) float64 {
	rad := math.Pi / 180
	a := math.Pow(math.Sin((lat2-lat1)*rad/2), 2) + math.Cos(lat1*rad)*math.Cos(lat2*rad)*math.Pow(math.Sin((lon2-lon1)*rad/2), 2)
	return 6371 * 2 * math.Asin(math.Min(1, math.Sqrt(a)))
}

// Search lists the eligible shops of a city that fit. Nothing is reserved and nothing about the reader is kept.
func Search(ctx context.Context, pool *pgxpool.Pool, in Query, now time.Time) (Page, error) {
	page := Page{Results: []Result{}}
	q, day, offset, err := in.check()
	if err != nil {
		return page, err
	}
	all, _, partial, err := ranked(ctx, pool, q, day, now)
	if err != nil {
		return page, err
	}
	page.Total, page.Partial = len(all), partial
	var results []Result
	results, page.Next = cut(all, offset, q.Limit)
	for _, r := range results {
		r.Products = r.Products[:min(len(r.Products), perShop)]
		page.Results = append(page.Results, r)
	}
	return page, nil
}

// Browse is the public page's view of the one search: its shops as they are ranked, or their products, taken one
// of each shop in turn in that same order. Limit and Cursor count what is asked for.
func Browse(ctx context.Context, pool *pgxpool.Pool, in Query, products bool, now time.Time) (w Window, err error) {
	q, day, offset, err := in.check()
	if err != nil {
		return w, err
	}
	all, categories, partial, err := ranked(ctx, pool, q, day, now)
	if err != nil {
		return w, err
	}
	w.Categories, w.Partial = categories, partial
	if !products {
		w.Total = len(all)
		w.Shops, w.Next = cut(all, offset, q.Limit)
		return w, nil
	}
	offers := []Offer{}
	for turn, more := 0, true; more; turn++ {
		more = false
		for _, r := range all {
			if turn < len(r.Products) {
				offers, more = append(offers, Offer{r.Shop, r.Products[turn], r.Delivery}), true
			}
		}
	}
	w.Total = len(offers)
	w.Offers, w.Next = cut(offers, offset, q.Limit)
	return w, nil
}

// cut is one page of a list, with the cursor of the next one.
func cut[T any](all []T, offset, limit int) (page []T, next string) {
	if offset >= len(all) {
		return nil, ""
	}
	end := min(offset+limit, len(all))
	if end < len(all) {
		next = strconv.Itoa(end)
	}
	return all[offset:end], next
}

// ranked is the one ordering: every shop that fits, best first, each with all its products that fit.
func ranked(ctx context.Context, pool *pgxpool.Pool, q Query, day, now time.Time) (all []Result, categories []Category, partial bool, err error) {
	today := scheduling.Day(now, scheduling.Zone).Format(scheduling.DateLayout)
	rows, err := pool.Query(ctx, `SELECT public_id FROM discovery_listing WHERE listed AND ($1 = '' OR city_key = $1) AND ($2 = '' OR state = $2)
		ORDER BY md5(public_id || $3) LIMIT $4`, q.City, q.State, today, candidates+1)
	if err != nil {
		return nil, nil, false, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, nil, false, err
	}
	if len(ids) > candidates {
		ids, partial = ids[:candidates], true
	}
	headings := map[string]int{}
	for _, id := range ids {
		err := Open(ctx, pool, id, func(tx pgx.Tx, _ string, l Loaded) error {
			r, ok, err := q.result(ctx, tx, l, day, now)
			for _, p := range r.offered {
				if p.Category == "" {
					continue
				}
				i, known := headings[Fold(p.Category)]
				if !known {
					i, headings[Fold(p.Category)] = len(categories), len(categories)
					categories = append(categories, Category{Name: p.Category})
				}
				if categories[i].PhotoID == "" && p.HasPhoto {
					categories[i].PhotoSlug, categories[i].PhotoID = l.Shop.Slug, p.ID
				}
			}
			if ok {
				r.tie = sha256.Sum256([]byte(id + today))
				all = append(all, r)
			}
			return err
		})
		if err != nil && !errors.Is(err, ErrNotListed) {
			return nil, nil, false, err
		}
	}
	slices.SortFunc(all, func(a, b Result) int {
		return cmp.Or(cmp.Compare(b.near, a.near), cmp.Compare(bucket(a.DistanceKm), bucket(b.DistanceKm)),
			cmp.Compare(b.score, a.score), slices.Compare(a.tie[:], b.tie[:]))
	})
	slices.SortFunc(categories, func(a, b Category) int { return strings.Compare(Fold(a.Name), Fold(b.Name)) })
	return all, categories, partial, nil
}

// bucket groups distances by 5 km, so a few streets do not outweigh what customers said; unknown comes last.
func bucket(km *float64) int {
	if km == nil {
		return math.MaxInt32
	}
	return int(*km / 5)
}

// result says whether a shop fits, and how it ranks.
func (q Query) result(ctx context.Context, tx pgx.Tx, l Loaded, day, now time.Time) (r Result, ok bool, err error) {
	// The index may be behind the registration: the registration is what counts.
	if q.City != "" && CityKey(l.Shop.City) != q.City || q.State != "" && l.Shop.State != q.State {
		return r, false, nil
	}
	r.Shop = l.Shop
	if q.District != "" {
		for _, z := range l.Shop.Zones {
			if Fold(z.Name) == q.District {
				r.Delivery = &z
				r.near = 1
				break
			}
		}
		if Fold(l.Shop.District) == q.District {
			r.near = 2
		}
	}
	p := l.Profile
	if q.Latitude != nil && p.Latitude != nil {
		km := math.Round(distanceKm(*q.Latitude, *q.Longitude, *p.Latitude, *p.Longitude))
		r.DistanceKm = &km
	}
	within := r.DistanceKm != nil && l.Shop.RadiusKm > 0 && *r.DistanceKm <= float64(l.Shop.RadiusKm)
	switch q.Modality {
	case "retirada":
		if !l.Shop.Pickup {
			return r, false, nil
		}
	case "entrega":
		// With a district that is not among the shop's areas, only its radius can still reach it.
		if !l.Shop.Delivery || q.District != "" && r.Delivery == nil && len(l.Shop.Zones) > 0 && !within {
			return r, false, nil
		}
	}
	anyCategory := q
	anyCategory.Category = ""
	products := anyCategory.Matches(l)
	if q.Date != "" && len(products) > 0 {
		agenda := l.Agenda
		first, last := agenda.Range(1, now)
		if day.Before(first) || day.After(last) {
			return r, false, nil
		}
		used, err := ordering.Usage(ctx, tx, agenda, day, day, now)
		if err != nil {
			return r, false, err
		}
		products = slices.DeleteFunc(products, func(p Product) bool {
			return !agenda.Fits(day, used, agenda.Need(scheduling.Load{p.ID: 1}), p.LeadDays, now)
		})
	}
	r.offered = products
	if q.Category != "" {
		products = slices.DeleteFunc(slices.Clone(products), func(p Product) bool { return Fold(p.Category) != q.Category })
	}
	if len(products) == 0 {
		return r, false, nil
	}
	r.Products = products
	rating := l.Shop.Rating
	r.score = math.Round((float64(rating.Count)*rating.Average+priorWeight*priorRating)/(float64(rating.Count)+priorWeight)*10) / 10
	return r, true, nil
}
