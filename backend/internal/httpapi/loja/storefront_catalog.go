package loja

import (
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"unicode"

	"github.com/jackc/pgx/v5"
	"golang.org/x/text/unicode/norm"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/product"
)

// The catalogue of the public shop (decision 0023): everything the shop offers,
// searched, filtered, sorted and paged on the server, so a shop of hundreds of
// products sends a page at a time and the count is always the filtered one.

const (
	storefrontPage    = 24
	storefrontMaxPage = 60
	maxFeatured       = 3
)

// shopProducts reads what the shop offers today, in the shop's order, with the
// photo of each, and which of those are its highlights.
func shopProducts(r *http.Request, tx pgx.Tx, slug string) (items, featured []storefrontProduct, err error) {
	v, err := catalog.Published(r.Context(), tx)
	if err != nil {
		return nil, nil, err
	}
	photos, err := comum.ProductPhotos(r, tx)
	if err != nil {
		return nil, nil, err
	}
	raw := map[string]struct {
		base     int64
		featured bool
		position int
	}{}
	drawn := map[string]struct{ buildable, cake bool }{}
	for _, t := range v.Document.ProductTypes {
		drawn[t.ID] = struct{ buildable, cake bool }{isDrawn(t), isCake(t)}
		var base int64
		if t.BaseCents != nil && *t.BaseCents > 0 {
			base = *t.BaseCents
		}
		raw[t.ID] = struct {
			base     int64
			featured bool
			position int
		}{base, t.Featured, t.Position}
	}
	for _, t := range v.Document.Offered().ProductTypes {
		item := storefrontProduct{ID: t.ID, Name: t.Name, Summary: t.Summary, Drawing: t.Drawing,
			Category: strings.TrimSpace(t.Category), BaseCents: raw[t.ID].base, OnRequest: t.PriceOnRequest, order: raw[t.ID].position,
			buildable: drawn[t.ID].buildable, cake: drawn[t.ID].cake}
		if at, ok := photos[t.ID]; ok {
			item.PhotoURL = comum.ProductPhotoURL(slug, t.ID, at)
		}
		items = append(items, item)
	}
	// The shop's order: by position, and by name when positions tie.
	slices.SortStableFunc(items, func(a, b storefrontProduct) int {
		if a.order != b.order {
			return a.order - b.order
		}
		return strings.Compare(fold(a.Name), fold(b.Name))
	})
	for _, it := range items {
		if raw[it.ID].featured && len(featured) < maxFeatured {
			featured = append(featured, it)
		}
	}
	return items, featured, nil
}

// isDrawn is the rule of the customer's app (cake.ts): a product with a sponge or a frosting is built beside its drawing.
func isDrawn(t product.Type) bool {
	return slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool { return a.Visual == catalog.Sponge || a.Visual == catalog.Frosting })
}

// isCake says whether the page may call the product a cake; a shop of anything else never reads "bolo".
func isCake(t product.Type) bool {
	switch t.Drawing {
	case "cake", "wedding", "traditional", "mini", "pot":
		return true
	case "":
		return strings.Contains(fold(t.Name), "bolo") || (t.Origin != nil && strings.HasPrefix(t.Origin.TemplateKey, "bolo-"))
	}
	return false
}

// maxBuilders is how many products the hero offers to choose from.
const maxBuilders = 12

// buildersOf lists the products that can be built, in the shop's order.
func buildersOf(items []storefrontProduct) []storefrontBuilder {
	out := []storefrontBuilder{}
	for _, it := range items {
		if it.buildable && len(out) < maxBuilders {
			out = append(out, storefrontBuilder{ID: it.ID, Name: it.Name, Cake: it.cake, Drawing: it.Drawing, PhotoURL: it.PhotoURL})
		}
	}
	return out
}

// heroPhoto is a picture the shop sent of something it offers: of a highlight first. Never a stock picture.
func heroPhoto(featured, items []storefrontProduct) string {
	for _, list := range [][]storefrontProduct{featured, items} {
		for _, it := range list {
			if it.PhotoURL != "" {
				return it.PhotoURL
			}
		}
	}
	return ""
}

// categoriesOf lists the headings the offered products name, with how many each
// holds, in the order the first product of each comes. An empty one cannot exist.
func categoriesOf(items []storefrontProduct) []storefrontCategory {
	out := []storefrontCategory{}
	at := map[string]int{}
	for _, it := range items {
		if it.Category == "" {
			continue
		}
		key := fold(it.Category)
		i, ok := at[key]
		if !ok {
			i = len(out)
			at[key] = i
			out = append(out, storefrontCategory{Name: it.Category})
		}
		out[i].Count++
	}
	return out
}

// priceSpan is the lowest and highest base price, when at least two products
// have one. A product without a base price has no price to compare.
func priceSpan(items []storefrontProduct) *priceRange {
	var span priceRange
	n := 0
	for _, it := range items {
		if it.BaseCents <= 0 {
			continue
		}
		if n == 0 || it.BaseCents < span.MinCents {
			span.MinCents = it.BaseCents
		}
		if it.BaseCents > span.MaxCents {
			span.MaxCents = it.BaseCents
		}
		n++
	}
	if n < 2 {
		return nil
	}
	return &span
}

// fold lowers a text and drops its accents, so "Pão" is found by "pao".
func fold(s string) string {
	var b strings.Builder
	for _, r := range norm.NFD.String(strings.ToLower(s)) {
		if !unicode.Is(unicode.Mn, r) {
			b.WriteRune(r)
		}
	}
	return b.String()
}

type catalogQuery struct {
	Q, Category, Sort  string
	MinCents, MaxCents int64 // zero: no bound
	Page, Per          int
}

func queryOf(r *http.Request) catalogQuery {
	v := r.URL.Query()
	q := catalogQuery{
		Q:        strings.TrimSpace(v.Get("q")),
		Category: strings.TrimSpace(v.Get("categoria")),
		Sort:     v.Get("ordem"),
		Page:     1, Per: storefrontPage,
	}
	if len([]rune(q.Q)) > 80 {
		q.Q = string([]rune(q.Q)[:80])
	}
	if n, err := strconv.ParseInt(v.Get("min"), 10, 64); err == nil && n > 0 {
		q.MinCents = n
	}
	if n, err := strconv.ParseInt(v.Get("max"), 10, 64); err == nil && n > 0 {
		q.MaxCents = n
	}
	if n, err := strconv.Atoi(v.Get("pagina")); err == nil && n > 1 {
		q.Page = min(n, 1000)
	}
	if n, err := strconv.Atoi(v.Get("por")); err == nil && n > 0 {
		q.Per = min(n, storefrontMaxPage)
	}
	return q
}

// run filters, sorts and cuts the products. total is the size of the filtered
// set, not of the page. A product with no base price has no price to compare,
// so a price filter leaves it out and a sort by price puts it last.
func (q catalogQuery) run(items []storefrontProduct) (page []storefrontProduct, total int) {
	words := strings.Fields(fold(q.Q))
	cat := fold(q.Category)
	var set []storefrontProduct
	for _, it := range items {
		if cat != "" && fold(it.Category) != cat {
			continue
		}
		if q.MinCents > 0 && (it.BaseCents == 0 || it.BaseCents < q.MinCents) {
			continue
		}
		if q.MaxCents > 0 && (it.BaseCents == 0 || it.BaseCents > q.MaxCents) {
			continue
		}
		hay := fold(it.Name + " " + it.Summary + " " + it.Category)
		if !slices.ContainsFunc(words, func(w string) bool { return !strings.Contains(hay, w) }) {
			set = append(set, it)
		}
	}
	switch q.Sort {
	case "nome":
		slices.SortStableFunc(set, func(a, b storefrontProduct) int { return strings.Compare(fold(a.Name), fold(b.Name)) })
	case "menor-preco", "maior-preco":
		desc := q.Sort == "maior-preco"
		slices.SortStableFunc(set, func(a, b storefrontProduct) int {
			switch {
			case a.BaseCents == 0 && b.BaseCents == 0:
				return 0
			case a.BaseCents == 0:
				return 1
			case b.BaseCents == 0:
				return -1
			case desc:
				return int(b.BaseCents - a.BaseCents)
			}
			return int(a.BaseCents - b.BaseCents)
		})
	}
	total = len(set)
	from := min((q.Page-1)*q.Per, total)
	return set[from:min(from+q.Per, total)], total
}

// storefrontProducts answers one page of the shop's catalogue.
func (s *server) storefrontProducts(w http.ResponseWriter, r *http.Request) {
	id, ok := s.storefrontTenant(w, r)
	if !ok {
		return
	}
	q := queryOf(r)
	var page []storefrontProduct
	var total int
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		items, _, err := shopProducts(r, tx, r.PathValue("slug"))
		if err != nil {
			return err
		}
		page, total = q.run(items)
		return nil
	})
	switch {
	case isNotPublished(err):
		page, total, err = nil, 0, nil
	case err != nil:
		s.Fail(w, r, err)
		return
	}
	if page == nil {
		page = []storefrontProduct{}
	}
	w.Header().Set("Cache-Control", "no-cache")
	comum.WriteJSON(w, http.StatusOK, map[string]any{
		"items": page, "total": total, "page": q.Page, "perPage": q.Per,
		"hasMore": q.Page*q.Per < total,
	})
}

func isNotPublished(err error) bool { return errors.Is(err, catalog.ErrNotPublished) }
