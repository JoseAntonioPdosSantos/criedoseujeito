package painel

import (
	"context"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/guide"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// The shop's guide (decision 0059): only in the signed-in panel, only published versions, and nothing it records
// changes the catalog, the allergens or any rule.

// guided answers 404 while the guide is off, before anything else.
func (s *server) guided(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		on, err := guide.On(r.Context(), s.Pool)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !on {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (s *server) guideFail(w http.ResponseWriter, r *http.Request, err error) {
	var field *guide.FieldError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
	case errors.Is(err, guide.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, guide.ErrChanged):
		comum.Problem(w, r, http.StatusConflict, "GUIDE_NEW_VERSION", "A orientação mudou. Abra-a de novo.")
	default:
		s.Fail(w, r, err)
	}
}

const (
	guideNotice = "Orientação educativa. Não é parecer jurídico, não certifica o estabelecimento e não garante ausência de alergênicos."
	guideGone   = "Esta orientação está indisponível no momento. Consulte a vigilância sanitária da sua cidade ou o órgão competente."
	// systemAllergens is the one action that comes from the shop's own data, not from content.
	systemAllergens = "sys:allergens"
)

var themeLabels = map[string]string{
	"ALERGENICOS": "Alergênicos", "FORNECEDORES": "Compras e fornecedores", "BOAS_PRATICAS": "Boas práticas",
	"REVISAO_CATALOGO": "Revisão de catálogo", "ROTULAGEM": "Rotulagem", "OPERACAO": "Sua operação",
}

// guideCard is a thing to do, in the overview or beside a task.
type guideCard struct {
	Item          string `json:"item"`
	Version       int    `json:"version"`
	Slug          string `json:"slug,omitempty"`
	Title         string `json:"title"`
	Benefit       string `json:"benefit"`
	Category      string `json:"category"`
	Minutes       int    `json:"minutes,omitempty"`
	Action        string `json:"action,omitempty"`
	Applicability string `json:"applicability"`
	Updated       bool   `json:"updated,omitempty"`
}

type guideItem struct {
	Slug          string   `json:"slug"`
	Version       int      `json:"version"`
	Theme         string   `json:"theme"`
	Title         string   `json:"title"`
	Question      string   `json:"question"`
	Summary       string   `json:"summary"`
	Categories    []string `json:"categories"`
	Spheres       []string `json:"spheres"`
	Authorities   []string `json:"authorities"`
	Applicability string   `json:"applicability"`
	Minutes       int      `json:"minutes"`
	Read          bool     `json:"read"`
	Aside         bool     `json:"aside"`
	Updated       bool     `json:"updated"`
	places        []string
	action        string
	topicID       string
}

// guideView is what the shop may see now.
type guideView struct {
	profile guide.Profile
	set     bool
	items   []guideItem
	live    map[string]guide.Live
	marks   map[string]guide.Mark
	// pending counts the options a customer could be offered whose allergens nobody reviewed, as the catalog says.
	pending int
}

func readGuide(ctx context.Context, tx pgx.Tx, userID string) (v guideView, err error) {
	if v.profile, v.set, err = guide.ReadProfile(ctx, tx); err != nil {
		return v, err
	}
	feed, err := guide.Feed(ctx, tx, clock.Today())
	if err != nil {
		return v, err
	}
	if v.marks, err = guide.Marks(ctx, tx, userID); err != nil {
		return v, err
	}
	v.live, v.items = map[string]guide.Live{}, []guideItem{}
	now := time.Now()
	for _, l := range feed {
		c := l.Content
		match := c.Applicability.Match(v.profile)
		if match == guide.NotApplies {
			continue
		}
		m := v.marks[l.TopicID]
		item := guideItem{Slug: l.Slug, Version: l.Version, Theme: c.Theme, Title: c.Title, Question: c.Question, Summary: c.Summary,
			Categories: []string{}, Spheres: []string{}, Authorities: []string{}, Applicability: match, Minutes: c.Minutes(),
			Read: m.ReadVersion >= l.Version, Aside: m.Aside(l.Version, now), Updated: m.ReadVersion > 0 && m.ReadVersion < l.Version,
			places: c.Places, action: c.Action, topicID: l.TopicID}
		for _, claim := range c.Claims {
			if !slices.Contains(item.Categories, claim.Category) {
				item.Categories = append(item.Categories, claim.Category)
			}
		}
		for _, source := range c.Sources {
			if !slices.Contains(item.Spheres, source.Sphere) {
				item.Spheres = append(item.Spheres, source.Sphere)
			}
			if !slices.Contains(item.Authorities, source.Authority) {
				item.Authorities = append(item.Authorities, source.Authority)
			}
		}
		v.live[l.Slug] = l
		v.items = append(v.items, item)
	}
	draft, err := catalog.Draft(ctx, tx)
	if errors.Is(err, catalog.ErrNotPublished) || errors.Is(err, pgx.ErrNoRows) {
		return v, nil
	}
	if err != nil {
		return v, err
	}
	for _, t := range draft.Document.ProductTypes {
		for _, a := range t.Attributes {
			for _, o := range a.Options {
				if t.Active && a.Active && o.Active && o.Edible && !o.Reviewed {
					v.pending++
				}
			}
		}
	}
	return v, nil
}

func (i guideItem) card() guideCard {
	category := guide.Practice
	for _, c := range guide.Categories {
		if slices.Contains(i.Categories, c) {
			category = c
			break
		}
	}
	return guideCard{Item: i.topicID, Version: i.Version, Slug: i.Slug, Title: i.Title, Benefit: i.Question, Category: category,
		Minutes: i.Minutes, Action: i.action, Applicability: i.Applicability, Updated: i.Updated}
}

func (v guideView) allergenCard() (guideCard, bool) {
	if v.pending == 0 || v.marks[systemAllergens].Aside(v.pending, time.Now()) {
		return guideCard{}, false
	}
	benefit := "Há 1 opção do catálogo com alergênicos ainda não conferidos."
	if v.pending > 1 {
		benefit = "Há " + strconv.Itoa(v.pending) + " opções do catálogo com alergênicos ainda não conferidos."
	}
	// The version is how many are pending: put aside, it only comes back when there are more.
	return guideCard{Item: systemAllergens, Version: v.pending, Title: "Revise os alergênicos do seu catálogo", Benefit: benefit,
		Category: guide.Platform, Action: "REVIEW_ALLERGENS", Applicability: guide.Applies}, true
}

func (s *server) guideRead(w http.ResponseWriter, r *http.Request, p identity.Principal) (v guideView, ok bool) {
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		v, err = readGuide(r.Context(), tx, p.UserID)
		return err
	})
	if err != nil {
		s.guideFail(w, r, err)
		return v, false
	}
	return v, true
}

func (s *server) guideOverview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	v, ok := s.guideRead(w, r, p)
	if !ok {
		return
	}
	type themeRow struct {
		Key   string `json:"key"`
		Label string `json:"label"`
		Count int    `json:"count"`
		Read  int    `json:"read"`
	}
	type update struct {
		Slug      string `json:"slug"`
		Title     string `json:"title"`
		Version   int    `json:"version"`
		Date      string `json:"date"`
		Note      string `json:"note"`
		Withdrawn bool   `json:"withdrawn"`
	}
	out := struct {
		Notice     string        `json:"notice"`
		Owner      bool          `json:"owner"`
		ProfileSet bool          `json:"profileSet"`
		Profile    guide.Profile `json:"profile"`
		Actions    []guideCard   `json:"actions"`
		Themes     []themeRow    `json:"themes"`
		Updates    []update      `json:"updates"`
		Progress   struct {
			Read  int `json:"read"`
			Total int `json:"total"`
		} `json:"progress"`
	}{Notice: guideNotice, Owner: p.Role == identity.RoleOwner, ProfileSet: v.set, Profile: v.profile, Actions: []guideCard{}, Themes: []themeRow{}, Updates: []update{}}
	if card, ok := v.allergenCard(); ok && out.Owner {
		out.Actions = append(out.Actions, card)
	}
	if !v.set && out.Owner {
		out.Actions = append(out.Actions, guideCard{Item: "sys:profile", Version: 1, Title: "Conte como funciona sua operação",
			Benefit: "Assim o Guia mostra só o que pode se aplicar a você. Pode responder “não sei”.", Category: guide.Platform,
			Action: "OPEN_PROFILE", Applicability: guide.Applies})
	}
	for _, i := range v.items {
		out.Progress.Total++
		if i.Read {
			out.Progress.Read++
		} else if !i.Aside && len(out.Actions) < 3 {
			out.Actions = append(out.Actions, i.card())
		}
		if i.Updated {
			out.Updates = append(out.Updates, update{Slug: i.Slug, Title: i.Title, Version: i.Version, Date: v.live[i.Slug].PublishedOn, Note: v.live[i.Slug].Content.ChangeNote})
		}
	}
	for _, theme := range guide.Themes {
		row := themeRow{Key: theme, Label: themeLabels[theme]}
		for _, i := range v.items {
			if i.Theme == theme {
				row.Count++
				if i.Read {
					row.Read++
				}
			}
		}
		if row.Count > 0 {
			out.Themes = append(out.Themes, row)
		}
	}
	// What was read and is no longer there is said once, plainly.
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		rows, err := tx.Query(r.Context(), `SELECT t.slug, w.content->>'title', w.version, to_char(w.closed_at, 'YYYY-MM-DD')
			FROM guide_progress g JOIN guide_topic t ON t.id::text = g.item
			JOIN LATERAL (SELECT * FROM guide_version v WHERE v.topic_id = t.id AND v.published_at IS NOT NULL ORDER BY v.version DESC LIMIT 1) w ON true
			WHERE g.user_id = $1 AND g.read_version IS NOT NULL AND w.state = 'WITHDRAWN'`, p.UserID)
		if err != nil {
			return err
		}
		gone, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (u update, err error) {
			u.Withdrawn = true
			return u, row.Scan(&u.Slug, &u.Title, &u.Version, &u.Date)
		})
		out.Updates = append(out.Updates, gone...)
		return err
	})
	if err != nil {
		s.guideFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// guideTopics is the library: by theme, sphere, authority and words.
func (s *server) guideTopics(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	v, ok := s.guideRead(w, r, p)
	if !ok {
		return
	}
	q := r.URL.Query()
	theme, sphere, authority, words := q.Get("theme"), q.Get("sphere"), q.Get("authority"), q.Get("q")
	if len(words) > 80 {
		words = words[:80]
	}
	out := struct {
		Items       []guideItem `json:"items"`
		Authorities []string    `json:"authorities"`
		Total       int         `json:"total"`
	}{Items: []guideItem{}, Authorities: []string{}, Total: len(v.items)}
	for _, i := range v.items {
		for _, a := range i.Authorities {
			if !slices.Contains(out.Authorities, a) {
				out.Authorities = append(out.Authorities, a)
			}
		}
		if (theme == "" || i.Theme == theme) && (sphere == "" || slices.Contains(i.Spheres, sphere)) &&
			(authority == "" || slices.Contains(i.Authorities, authority)) && (words == "" || v.live[i.Slug].Content.Matches(words)) {
			out.Items = append(out.Items, i)
		}
	}
	slices.Sort(out.Authorities)
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) guideTopic(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	v, ok := s.guideRead(w, r, p)
	if !ok {
		return
	}
	slug := r.PathValue("slug")
	l, live := v.live[slug]
	if !live {
		// Published once and not shown now: said neutrally. Never published: nothing at all.
		var version int
		var withdrawn bool
		err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
			version, withdrawn, err = guide.Gone(r.Context(), tx, slug)
			if err != nil {
				return err
			}
			// A version that is fine and only does not apply to this shop is not "unavailable".
			feed, err := guide.Feed(r.Context(), tx, clock.Today())
			if slices.ContainsFunc(feed, func(l guide.Live) bool { return l.Slug == slug }) {
				return guide.ErrNotFound
			}
			return err
		})
		if err != nil {
			s.guideFail(w, r, err)
			return
		}
		comum.WriteJSON(w, http.StatusOK, map[string]any{"available": false, "message": guideGone, "version": version, "withdrawn": withdrawn})
		return
	}
	c := l.Content
	var item guideItem
	for _, i := range v.items {
		if i.Slug == slug {
			item = i
		}
	}
	// The catalog's ids are the sources' ids; they say nothing to the shop.
	comum.WriteJSON(w, http.StatusOK, map[string]any{
		"available": true, "notice": guideNotice, "item": l.TopicID, "slug": slug, "version": l.Version, "publishedOn": l.PublishedOn,
		"applicability": item.Applicability, "read": item.Read, "aside": item.Aside, "updated": item.Updated, "minutes": item.Minutes,
		"content": c,
	})
}

func (s *server) guideContext(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	place := r.URL.Query().Get("place")
	if !slices.Contains(guide.Places, place) {
		s.FieldProblem(w, r, "place", "Lugar desconhecido.")
		return
	}
	v, ok := s.guideRead(w, r, p)
	if !ok {
		return
	}
	cards := []guideCard{}
	if card, ok := v.allergenCard(); ok && place != "SHEET" && p.Role == identity.RoleOwner {
		cards = append(cards, card)
	}
	for _, i := range v.items {
		if slices.Contains(i.places, place) && !i.Read && !i.Aside && len(cards) < 2 {
			cards = append(cards, i.card())
		}
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"cards": cards})
}

func (s *server) putGuideProfile(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in guide.Profile
	if !comum.Decode(w, r, &in) {
		return
	}
	in, err := guide.CleanProfile(in)
	if err == nil {
		err = s.shopTx(r, p, "GUIDE_PROFILE", func(tx pgx.Tx) error { return guide.SaveProfile(r.Context(), tx, in) })
	}
	if err != nil {
		s.guideFail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

var guideEvents = map[string]string{"open": "OPENED", "follow": "FOLLOWED", "read": "READ", "dismiss": "DISMISSED", "snooze": "SNOOZED"}

// guideState records what the person did with an item: a published topic, or the allergen review of the catalog.
func (s *server) guideState(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Item    string `json:"item"`
		Action  string `json:"action"`
		Version int    `json:"version"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		v, err := readGuide(r.Context(), tx, p.UserID)
		if err != nil {
			return err
		}
		topic := ""
		for _, i := range v.items {
			if i.topicID == in.Item {
				if topic = i.topicID; in.Version != i.Version {
					return guide.ErrChanged
				}
			}
		}
		if topic == "" && (in.Item != systemAllergens || p.Role != identity.RoleOwner || in.Version < 1 || in.Version > v.pending || (in.Action != "dismiss" && in.Action != "snooze")) {
			return guide.ErrNotFound
		}
		if event := guideEvents[in.Action]; event != "" && topic != "" {
			if err := guide.Count(r.Context(), tx, topic, event, clock.Today()); err != nil {
				return err
			}
		}
		if in.Action == "open" || in.Action == "follow" {
			return nil
		}
		return guide.Do(r.Context(), tx, p.UserID, in.Item, in.Action, in.Version)
	})
	if err != nil {
		s.guideFail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) guideFeedback(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Version int    `json:"version"`
		Kind    string `json:"kind"`
		Comment string `json:"comment"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byGuideFeedback.Allow(p.TenantID + "|" + p.UserID) {
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitos envios. Aguarde um pouco.")
		return
	}
	v, ok := s.guideRead(w, r, p)
	if !ok {
		return
	}
	l, live := v.live[r.PathValue("slug")]
	if !live || l.Version != in.Version {
		s.guideFail(w, r, guide.ErrChanged)
		return
	}
	if err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		return guide.Report(r.Context(), tx, l.TopicID, l.Version, in.Kind, in.Comment)
	}); err != nil {
		s.guideFail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
