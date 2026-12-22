// Package clock is the platform's calendar: the day is São Paulo's (decision 0028),
// whatever the time zone of the server or of the database.
package clock

import (
	"time"
	_ "time/tzdata" // the zone must exist even in a minimal container
)

const DateLayout = "2006-01-02"

var zone = func() *time.Location {
	z, err := time.LoadLocation("America/Sao_Paulo")
	if err != nil {
		panic(err)
	}
	return z
}()

// Today is the current day in São Paulo, as YYYY-MM-DD.
func Today() string { return time.Now().In(zone).Format(DateLayout) }

// DayOf is the São Paulo day of a moment, as YYYY-MM-DD.
func DayOf(t time.Time) string { return t.In(zone).Format(DateLayout) }

// ValidZone says whether name is a time zone of the IANA database, as a browser reports it. The server's own
// ("Local") is not one of them.
func ValidZone(name string) bool {
	if name == "" || name == "Local" || len(name) > 64 {
		return false
	}
	_, err := time.LoadLocation(name)
	return err == nil
}
