// Package scheduling says on which days a shop can take an order. It knows
// nothing about the catalogue: what an order takes comes counted per product.
package scheduling

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
	_ "time/tzdata" // the zone must exist wherever the server runs
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// Zone is the clock of a shop that did not choose one.
var Zone = func() *time.Location {
	zone, err := time.LoadLocation("America/Sao_Paulo")
	if err != nil {
		panic(err)
	}
	return zone
}()

// DateLayout is how days travel and are stored.
const DateLayout = "2006-01-02"

// Settings is a shop's agenda.
type Settings struct {
	// Days are the weekdays the shop attends, Sunday first.
	Days [7]bool `json:"days"`
	// Limited turns the production limits on. Off, a day the shop attends takes
	// any quantity, and the shop still accepts or refuses each order.
	Limited bool `json:"limited"`
	// Lines are the productions that fill up on their own (cakes, savouries).
	// The first one also takes every product no line names.
	Lines []Line `json:"lines"`
	// Capacity is how agendas saved before the lines said it: one number a
	// weekday, zero meaning closed. upgrade turns it into the fields above.
	Capacity *[7]int `json:"capacity,omitempty"`
	// Windows are the times offered for pickup or delivery, as "09:00-12:00".
	Windows []string `json:"windows"`
	// HorizonDays is how far ahead a date can be asked.
	HorizonDays int `json:"horizonDays"`
	// HoldHours is how long an order keeps its place waiting for the shop.
	HoldHours int `json:"holdHours"`
	// Blocked are days off, as "2006-01-02".
	Blocked []string `json:"blocked"`
	// zone is the shop's, read with the agenda; see Location.
	zone *time.Location
}

// Line is one production and how much it makes. What it counts is what its
// products are sold by: cakes, units or hundreds.
type Line struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	// Capacity is how much fits in each weekday, Sunday first; zero: none that day.
	Capacity [7]int `json:"capacity"`
	// Weekly is the most in a week, Monday to Sunday; zero: no weekly limit.
	Weekly   int      `json:"weekly"`
	Products []string `json:"products"`
}

// Suggestion is what the panel shows before the shop saves its own.
func Suggestion() Settings {
	return Settings{
		Days:        [7]bool{false, false, true, true, true, true, true},
		Lines:       []Line{{ID: "geral", Name: "Produção", Capacity: [7]int{0, 0, 6, 6, 6, 6, 6}, Products: []string{}}},
		Windows:     []string{"09:00-12:00", "14:00-18:00"},
		HorizonDays: 60,
		HoldHours:   48,
		Blocked:     []string{},
	}
}

func (s Settings) upgrade() Settings {
	if s.Capacity != nil && len(s.Lines) == 0 {
		for i, n := range s.Capacity {
			s.Days[i] = n > 0
		}
		s.Limited = true
		s.Lines = []Line{{ID: "geral", Name: "Produção", Capacity: *s.Capacity, Products: []string{}}}
	}
	s.Capacity = nil
	return s
}

var window = regexp.MustCompile(`^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$`)

// Normalize validates and orders what the shop typed. The message of the error
// is shown to the shop.
func (s Settings) Normalize() (Settings, error) {
	s = s.upgrade()
	if s.Limited && len(s.Lines) == 0 {
		return s, errors.New("crie ao menos uma produção para limitar a quantidade")
	}
	if len(s.Lines) > 12 {
		return s, errors.New("no máximo 12 produções")
	}
	lines := make([]Line, 0, len(s.Lines))
	ids, taken := map[string]bool{}, map[string]bool{}
	for i, l := range s.Lines {
		l.Name = strings.TrimSpace(l.Name)
		if n := utf8.RuneCountInString(l.Name); n < 1 || n > 40 {
			return s, errors.New("dê um nome de até 40 letras a cada produção")
		}
		for n := i; l.ID == "" || len(l.ID) > 40 || ids[l.ID]; n++ {
			l.ID = "p" + strconv.Itoa(n+1)
		}
		ids[l.ID] = true
		for _, n := range l.Capacity {
			if n < 0 || n > 10000 {
				return s, errors.New(l.Name + ": a quantidade por dia vai de 0 a 10000")
			}
		}
		if l.Weekly < 0 || l.Weekly > 70000 {
			return s, errors.New(l.Name + ": o limite da semana vai de 0 a 70000")
		}
		products := []string{}
		for _, id := range l.Products {
			if id != "" && len(id) <= 64 && !taken[id] && len(taken) < 200 {
				taken[id] = true
				products = append(products, id)
			}
		}
		l.Products = products
		lines = append(lines, l)
	}
	s.Lines = lines
	if len(s.Windows) < 1 || len(s.Windows) > 8 {
		return s, errors.New("informe de 1 a 8 horários")
	}
	s.Windows = slices.Compact(slices.Sorted(slices.Values(s.Windows)))
	for _, w := range s.Windows {
		if !window.MatchString(w) || w[:5] >= w[6:] {
			return s, errors.New("horário inválido: use o formato 09:00-12:00")
		}
	}
	if s.HorizonDays < 1 || s.HorizonDays > 365 {
		return s, errors.New("a agenda abre de 1 a 365 dias à frente")
	}
	if s.HoldHours < 1 || s.HoldHours > 168 {
		return s, errors.New("o prazo para responder vai de 1 a 168 horas")
	}
	if len(s.Blocked) > 200 {
		return s, errors.New("há datas bloqueadas demais")
	}
	for _, day := range s.Blocked {
		if _, err := time.Parse(DateLayout, day); err != nil {
			return s, errors.New("data bloqueada inválida: " + day)
		}
	}
	s.Blocked = slices.Compact(slices.Sorted(slices.Values(s.Blocked)))
	if s.Blocked == nil {
		s.Blocked = []string{}
	}
	return s, nil
}

// Day is the date that now is in zone. Dates are kept as midnight in UTC, so that counting days never meets a
// clock change: some zones have no midnight on the day theirs starts.
func Day(now time.Time, zone *time.Location) time.Time {
	y, m, d := now.In(zone).Date()
	return time.Date(y, m, d, 0, 0, 0, 0, time.UTC)
}

// StartOf is the instant a date begins in zone.
func StartOf(day time.Time, zone *time.Location) time.Time {
	start, _ := Span(day.Format(DateLayout), "00:00-00:00", zone)
	return *start
}

// Range is the first and last day that can be asked at now with leadDays of
// notice. The same day is never offered.
func (s Settings) Range(leadDays int, now time.Time) (first, last time.Time) {
	today := Day(now, s.Location())
	return today.AddDate(0, 0, max(leadDays, 1)), today.AddDate(0, 0, s.HorizonDays)
}

// Load is what an order takes: product id to how much of it.
type Load map[string]int

// Used is what the days already hold: day to line position to how much.
type Used map[string]map[int]int

// LineOf is the line that makes a product: the one naming it, else the first.
func (s Settings) LineOf(product string) int {
	for i, l := range s.Lines {
		if slices.Contains(l.Products, product) {
			return i
		}
	}
	return 0
}

// Need says how much of each line an order takes.
func (s Settings) Need(load Load) map[int]int {
	need := map[int]int{}
	for product, n := range load {
		need[s.LineOf(product)] += n
	}
	return need
}

// Week is the Monday of the week of day: weekly limits run Monday to Sunday.
func Week(day time.Time) time.Time { return day.AddDate(0, 0, -(int(day.Weekday())+6)%7) }

// Room is how much line still makes on day; it can be negative.
func (s Settings) Room(line int, day time.Time, used Used) int {
	l := s.Lines[line]
	room := l.Capacity[day.Weekday()] - used[day.Format(DateLayout)][line]
	if l.Weekly > 0 {
		week := 0
		for i := range 7 {
			week += used[Week(day).AddDate(0, 0, i).Format(DateLayout)][line]
		}
		room = min(room, l.Weekly-week)
	}
	return room
}

// Attends says whether the shop works on day, whatever is already ordered.
func (s Settings) Attends(day time.Time) bool {
	return s.Days[day.Weekday()] && !slices.Contains(s.Blocked, day.Format(DateLayout))
}

// Fits says whether day takes an order. An empty need asks only whether there
// is still room for something.
func (s Settings) Fits(day time.Time, used Used, need map[int]int, leadDays int, now time.Time) bool {
	first, last := s.Range(leadDays, now)
	if day.Before(first) || day.After(last) || !s.Attends(day) {
		return false
	}
	if !s.Limited {
		return true
	}
	if len(need) == 0 {
		for i := range s.Lines {
			if s.Room(i, day, used) > 0 {
				return true
			}
		}
		return false
	}
	for line, n := range need {
		if line >= len(s.Lines) || s.Room(line, day, used) < n {
			return false
		}
	}
	return true
}

// Open lists the days that take such an order.
func (s Settings) Open(used Used, need map[int]int, leadDays int, now time.Time) []string {
	days := []string{}
	first, last := s.Range(leadDays, now)
	for day := first; !day.After(last); day = day.AddDate(0, 0, 1) {
		if s.Fits(day, used, need, leadDays, now) {
			days = append(days, day.Format(DateLayout))
		}
	}
	return days
}

// ErrNotSet means the shop has not opened its agenda.
var ErrNotSet = errors.New("scheduling: no agenda")

// Get reads the agenda of the transaction's shop.
func Get(ctx context.Context, tx pgx.Tx) (Settings, error) {
	var raw []byte
	var s Settings
	err := tx.QueryRow(ctx, `SELECT settings FROM schedule`).Scan(&raw)
	if errors.Is(err, pgx.ErrNoRows) {
		return s, ErrNotSet
	}
	if err != nil {
		return s, err
	}
	if err := json.Unmarshal(raw, &s); err != nil {
		return s, err
	}
	zone, err := ZoneOf(ctx, tx)
	return s.upgrade().In(zone), err
}

// Save stores an agenda that passed Normalize.
func Save(ctx context.Context, tx pgx.Tx, s Settings) error {
	raw, err := json.Marshal(s)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO schedule (tenant_id, settings) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1)
		ON CONFLICT (tenant_id) DO UPDATE SET settings = excluded.settings, updated_at = now()`, raw)
	return err
}
