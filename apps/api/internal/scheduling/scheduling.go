// Package scheduling says on which days a shop can take a cake. It knows
// nothing about the catalogue: lead time and production points come computed.
package scheduling

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"
	"slices"
	"time"
	_ "time/tzdata" // the zone must exist wherever the server runs

	"github.com/jackc/pgx/v5"
)

// Zone is the clock of every shop. [PREMISSA] shops outside Brasília time will
// need it as a setting.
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
	// Capacity is the production points of each weekday, Sunday first. Zero
	// means closed.
	Capacity [7]int `json:"capacity"`
	// Windows are the times offered for pickup or delivery, as "09:00-12:00".
	Windows []string `json:"windows"`
	// HorizonDays is how far ahead a date can be asked.
	HorizonDays int `json:"horizonDays"`
	// HoldHours is how long an order keeps its place waiting for the shop.
	HoldHours int `json:"holdHours"`
	// Blocked are days off, as "2006-01-02".
	Blocked []string `json:"blocked"`
}

// Suggestion is what the panel shows before the shop saves its own.
func Suggestion() Settings {
	return Settings{
		Capacity:    [7]int{0, 0, 6, 6, 6, 6, 6},
		Windows:     []string{"09:00-12:00", "14:00-18:00"},
		HorizonDays: 60,
		HoldHours:   48,
		Blocked:     []string{},
	}
}

var window = regexp.MustCompile(`^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$`)

// Normalize validates and orders what the shop typed. The message of the error
// is shown to the shop.
func (s Settings) Normalize() (Settings, error) {
	for _, points := range s.Capacity {
		if points < 0 || points > 1000 {
			return s, errors.New("a capacidade de cada dia vai de 0 a 1000 pontos")
		}
	}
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

// Range is the first and last day that can be asked at now with leadDays of
// notice. The same day is never offered.
func (s Settings) Range(leadDays int, now time.Time) (first, last time.Time) {
	y, m, d := now.In(Zone).Date()
	today := time.Date(y, m, d, 0, 0, 0, 0, Zone)
	return today.AddDate(0, 0, max(leadDays, 1)), today.AddDate(0, 0, s.HorizonDays)
}

// Fits says whether day takes a cake of need points, given the points used.
func (s Settings) Fits(day time.Time, used, need, leadDays int, now time.Time) bool {
	first, last := s.Range(leadDays, now)
	capacity := s.Capacity[day.Weekday()]
	return !day.Before(first) && !day.After(last) && capacity > 0 && used+need <= capacity &&
		!slices.Contains(s.Blocked, day.Format(DateLayout))
}

// Open lists the days that take such a cake. used is keyed by day.
func (s Settings) Open(used map[string]int, need, leadDays int, now time.Time) []string {
	days := []string{}
	first, last := s.Range(leadDays, now)
	for day := first; !day.After(last); day = day.AddDate(0, 0, 1) {
		key := day.Format(DateLayout)
		if s.Fits(day, used[key], need, leadDays, now) {
			days = append(days, key)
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
	return s, json.Unmarshal(raw, &s)
}

// Save stores an agenda that passed Normalize.
func Save(ctx context.Context, tx pgx.Tx, s Settings) error {
	raw, err := json.Marshal(s)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO schedule (tenant_id, settings) VALUES (current_tenant_id(), $1)
		ON CONFLICT (tenant_id) DO UPDATE SET settings = excluded.settings, updated_at = now()`, raw)
	return err
}
