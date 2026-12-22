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

	s.Limited = true
	cakes := map[int]int{0: 2}
	got := s.Open(Used{"2026-12-10": {0: 5}, "2026-12-12": {0: 4}}, cakes, 2, now)
	want := []string{"2026-12-12", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"}
	if !slices.Equal(got, want) {
		t.Errorf("open days = %v, want %v", got, want)
	}
	// No notice at all still never offers today.
	if first := s.Open(nil, nil, 0, now)[0]; first != "2026-12-09" {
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
		"negative":        func(s *Settings) { s.Lines[0].Capacity[2] = -1 },
		"no line":         func(s *Settings) { s.Limited, s.Lines = true, nil },
		"unnamed line":    func(s *Settings) { s.Lines[0].Name = " " },
	} {
		bad := Suggestion()
		change(&bad)
		if _, err := bad.Normalize(); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
}

// Without a limit a day the shop attends takes anything.
func TestNoLimit(t *testing.T) {
	s := Suggestion()
	now := time.Date(2026, 12, 9, 12, 0, 0, 0, Zone)
	full := Used{"2026-12-11": {0: 500}}
	if !slices.Contains(s.Open(full, map[int]int{0: 1000}, 1, now), "2026-12-11") {
		t.Error("a shop with no limit refused a day")
	}
	if slices.Contains(s.Open(nil, nil, 1, now), "2026-12-14") { // a Monday
		t.Error("a day the shop does not attend was offered")
	}
}

// Each production fills up on its own, by the day and by the week.
func TestProductionLines(t *testing.T) {
	s := Suggestion()
	s.Limited = true
	every := [7]int{9, 9, 9, 9, 9, 9, 9}
	s.Lines = []Line{
		{Name: "Bolos", Capacity: every},
		{Name: "Casamento", Capacity: [7]int{1, 1, 1, 1, 1, 1, 1}, Weekly: 2, Products: []string{"noiva"}},
		{Name: "Salgados", Capacity: every, Products: []string{"salgado", "noiva"}},
	}
	s, err := s.Normalize()
	if err != nil {
		t.Fatal(err)
	}
	if s.LineOf("noiva") != 1 || s.LineOf("salgado") != 2 || s.LineOf("qualquer") != 0 {
		t.Fatalf("lines: %+v", s.Lines)
	}
	now := time.Date(2026, 12, 9, 12, 0, 0, 0, Zone) // Wednesday
	// Saturday the 12th has its wedding cake; Tuesday the 15th and Friday the 18th fill the next week.
	used := Used{"2026-12-12": {1: 1}, "2026-12-15": {1: 1}, "2026-12-18": {1: 1}}
	got := s.Open(used, s.Need(Load{"noiva": 1}), 1, now)
	for day, want := range map[string]bool{"2026-12-11": true, "2026-12-12": false, "2026-12-16": false, "2026-12-19": false, "2026-12-22": true} {
		if slices.Contains(got, day) != want {
			t.Errorf("%s open = %v, want %v", day, !want, want)
		}
	}
	// The other productions still have room on a day with the wedding cake taken.
	if !slices.Contains(s.Open(used, s.Need(Load{"qualquer": 9, "salgado": 9}), 1, now), "2026-12-12") {
		t.Error("one full production closed the others")
	}
}

// An agenda saved before the productions keeps meaning the same.
func TestOlderAgenda(t *testing.T) {
	s, err := Settings{Capacity: &[7]int{0, 0, 6, 0, 3, 0, 0}, Windows: []string{"09:00-12:00"}, HorizonDays: 30, HoldHours: 48}.Normalize()
	if err != nil || !s.Limited || s.Days != [7]bool{false, false, true, false, true, false, false} ||
		len(s.Lines) != 1 || s.Lines[0].Capacity[4] != 3 || s.Capacity != nil {
		t.Errorf("upgrade: %+v %v", s, err)
	}
}
