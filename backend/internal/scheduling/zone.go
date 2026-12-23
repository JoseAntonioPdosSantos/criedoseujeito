package scheduling

import (
	"context"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

// Every shop has its own clock (decision 0039): its agenda and its "today" are read in it.

// ZoneOf is the zone of the transaction's shop.
func ZoneOf(ctx context.Context, tx pgx.Tx) (*time.Location, error) {
	var name string
	if err := tx.QueryRow(ctx, `SELECT timezone FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&name); err != nil {
		return nil, err
	}
	return time.LoadLocation(name)
}

// Location is the zone the agenda is read in: the shop's, or the default for one that was not read from a shop.
func (s Settings) Location() *time.Location {
	if s.zone == nil {
		return Zone
	}
	return s.zone
}

// In returns the agenda read in another zone.
func (s Settings) In(zone *time.Location) Settings {
	s.zone = zone
	return s
}

// Span turns a day and a window of the shop's calendar ("09:00-12:00", or "até 18:00", which only ends) into
// instants. What does not have that shape yields nil. A window never ends before it begins: one that falls
// wholly in an hour the clock skips keeps its length from the jump on.
func Span(day, window string, zone *time.Location) (start, end *time.Time) {
	if until, ok := strings.CutPrefix(window, "até "); ok {
		return nil, instant(day, until, zone)
	}
	from, to, ok := strings.Cut(window, "-")
	if !ok {
		return nil, nil
	}
	start, end = instant(day, from, zone), instant(day, to, zone)
	if start != nil && end != nil && from < to && !end.After(*start) {
		a, _ := time.Parse("15:04", from)
		b, _ := time.Parse("15:04", to)
		later := start.Add(b.Sub(a))
		end = &later
	}
	return start, end
}

// instant is the moment a clock shows that day and time in zone (decision 0039). A time shown twice is the first
// of the two; a time the clock skips is the moment of the jump.
func instant(day, clock string, zone *time.Location) *time.Time {
	wall, err := time.Parse(DateLayout+" 15:04", day+" "+clock)
	if err != nil {
		return nil
	}
	shows := func(t time.Time) string { return t.In(zone).Format(DateLayout + " 15:04") }
	// The offsets on each side of any change near that time give the two candidates.
	offset := func(t time.Time) time.Duration {
		_, seconds := t.In(zone).Zone()
		return time.Duration(seconds) * time.Second
	}
	early, late := wall.Add(-offset(wall.Add(-24*time.Hour))), wall.Add(-offset(wall.Add(24*time.Hour)))
	if late.Before(early) {
		early, late = late, early
	}
	want := wall.Format(DateLayout + " 15:04")
	for _, t := range []time.Time{early, late} {
		if shows(t) == want {
			return &t
		}
	}
	jump, _ := late.In(zone).ZoneBounds()
	jump = jump.UTC()
	return &jump
}
