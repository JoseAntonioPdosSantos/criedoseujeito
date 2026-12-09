package scheduling

import (
	"slices"
	"testing"
	"time"
)

func TestOpenDays(t *testing.T) {
	s := Suggestion() // closed on Sunday and Monday, 6 points otherwise
	s.HorizonDays = 10
	s.Blocked = []string{"2026-12-11"}
	// Tuesday 2026-12-08, 23:30 in Brazil: already the 9th in UTC.
	now := time.Date(2026, 12, 9, 2, 30, 0, 0, time.UTC)

	got := s.Open(map[string]int{"2026-12-10": 5, "2026-12-12": 4}, 2, 2, now)
	want := []string{"2026-12-12", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"}
	if !slices.Equal(got, want) {
		t.Errorf("open days = %v, want %v", got, want)
	}
	// No notice at all still never offers today.
	if first := s.Open(nil, 1, 0, now)[0]; first != "2026-12-09" {
		t.Errorf("first day = %s", first)
	}
}

func TestNormalize(t *testing.T) {
	s := Suggestion()
	s.Windows = []string{"14:00-18:00", "09:00-12:00", "09:00-12:00"}
	got, err := s.Normalize()
	if err != nil || !slices.Equal(got.Windows, []string{"09:00-12:00", "14:00-18:00"}) {
		t.Errorf("normalize: %v %v", got.Windows, err)
	}
	for name, change := range map[string]func(*Settings){
		"inverted window": func(s *Settings) { s.Windows = []string{"12:00-09:00"} },
		"no window":       func(s *Settings) { s.Windows = nil },
		"bad date":        func(s *Settings) { s.Blocked = []string{"31/12"} },
		"no hold":         func(s *Settings) { s.HoldHours = 0 },
		"negative":        func(s *Settings) { s.Capacity[2] = -1 },
	} {
		bad := Suggestion()
		change(&bad)
		if _, err := bad.Normalize(); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
}
