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
// instants. What does not have that shape yields nil.
func Span(day, window string, zone *time.Location) (start, end *time.Time) {
	at := func(clock string) *time.Time {
		t, err := time.ParseInLocation(DateLayout+" 15:04", day+" "+clock, zone)
		if err != nil {
			return nil
		}
		t = t.UTC()
		return &t
	}
	if until, ok := strings.CutPrefix(window, "até "); ok {
		return nil, at(until)
	}
	from, to, ok := strings.Cut(window, "-")
	if !ok {
		return nil, nil
	}
	return at(from), at(to)
}
