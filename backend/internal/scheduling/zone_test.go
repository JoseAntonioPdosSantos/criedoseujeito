package scheduling

import (
	"testing"
	"time"
)

func zoneOf(t *testing.T, name string) *time.Location {
	z, err := time.LoadLocation(name)
	if err != nil {
		t.Fatal(err)
	}
	return z
}

func TestSpanWhenTheClockChanges(t *testing.T) {
	ny := zoneOf(t, "America/New_York")
	for _, c := range []struct{ day, window, start, end string }{
		{"2026-03-08", "02:30-03:30", "07:00", "07:30"}, // starts in the skipped hour
		{"2026-03-08", "01:30-02:30", "06:30", "07:00"}, // ends in it
		{"2026-03-08", "02:10-02:40", "07:00", "07:30"}, // wholly in it
		{"2026-11-01", "01:30-02:30", "05:30", "07:30"}, // the first of the two 01:30
		{"2026-06-10", "09:00-12:00", "13:00", "16:00"},
	} {
		start, end := Span(c.day, c.window, ny)
		if got := start.UTC().Format("15:04") + " " + end.UTC().Format("15:04"); got != c.start+" "+c.end {
			t.Errorf("%s %s = %s, want %s %s", c.day, c.window, got, c.start, c.end)
		}
	}
}

// Some zones skip midnight itself: the days of the agenda must not slide because of it.
func TestDaysWithoutAMidnight(t *testing.T) {
	for _, name := range []string{"America/Havana", "America/Santiago"} {
		zone := zoneOf(t, name)
		s := Settings{Days: [7]bool{true, true, true, true, true, true, true}, HorizonDays: 365}.In(zone)
		days := s.Open(Used{}, nil, 1, time.Date(2026, 1, 15, 12, 0, 0, 0, zone))
		for i, day := range days {
			if want := time.Date(2026, 1, 16+i, 0, 0, 0, 0, time.UTC).Format(DateLayout); day != want {
				t.Fatalf("%s: day %d is %s, want %s", name, i, day, want)
			}
		}
		if len(days) != 365 {
			t.Errorf("%s: %d days", name, len(days))
		}
	}
}
