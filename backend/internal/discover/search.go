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
	candidates  = 200
	perShop     = 3
	priorRating = 4.0
	priorWeight = 5.0
)

// Query is what is searched. The city is required.
type Query struct {
	City, State, District string
	// Date is YYYY-MM-DD; only shops with room for a product that matches remain.
	Date string
	Text string
	// AnyWord matches a product with any of the words; by default all are asked.
	AnyWord     bool
	Category    string
	BudgetCents *int64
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
	case q.City == "":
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
		if err != nil || n < 0 || n > candidates {
			return q, day, 0, &FieldError{"cursor", "Página inválida."}
		}
		offset = n
	}
	if q.Limit <= 0 {
		q.Limit = PageSize
	}
	q.Limit = min(q.Limit, MaxPageSize)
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
	today := scheduling.Day(now, scheduling.Zone).Format(scheduling.DateLayout)
	rows, err := pool.Query(ctx, `SELECT public_id FROM discovery_listing WHERE listed AND city_key = $1 AND ($2 = '' OR state = $2)
		ORDER BY md5(public_id || $3) LIMIT $4`, q.City, q.State, today, candidates+1)
	if err != nil {
		return page, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return page, err
	}
	if len(ids) > candidates {
		ids, page.Partial = ids[:candidates], true
	}
	all := []Result{}
	for _, id := range ids {
		err := Open(ctx, pool, id, func(tx pgx.Tx, _ string, l Loaded) error {
			r, ok, err := q.result(ctx, tx, l, day, now)
			if ok {
				r.tie = sha256.Sum256([]byte(id + today))
				all = append(all, r)
			}
			return err
		})
		if err != nil && !errors.Is(err, ErrNotListed) {
			return page, err
		}
	}
	slices.SortFunc(all, func(a, b Result) int {
		return cmp.Or(cmp.Compare(b.near, a.near), cmp.Compare(bucket(a.DistanceKm), bucket(b.DistanceKm)),
			cmp.Compare(b.score, a.score), slices.Compare(a.tie[:], b.tie[:]))
	})
	page.Total = len(all)
	if offset < len(all) {
		end := min(offset+q.Limit, len(all))
		page.Results = all[offset:end]
		if end < len(all) {
			page.Next = strconv.Itoa(end)
		}
	}
	return page, nil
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
	if CityKey(l.Shop.City) != q.City || q.State != "" && l.Shop.State != q.State {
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
	products := q.Matches(l)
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
	if len(products) == 0 {
		return r, false, nil
	}
	r.Products = products[:min(len(products), perShop)]
	rating := l.Shop.Rating
	r.score = math.Round((float64(rating.Count)*rating.Average+priorWeight*priorRating)/(float64(rating.Count)+priorWeight)*10) / 10
	return r, true, nil
}
