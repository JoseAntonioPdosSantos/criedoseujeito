package growth

import (
	"testing"
	"time"
)

func TestDates(t *testing.T) {
	got := map[string]string{}
	for _, d := range Dates(time.Date(2027, 1, 1, 12, 0, 0, 0, time.UTC), 364) {
		got[d.Name] = d.Day.Format("01-02")
	}
	for name, want := range map[string]string{"Páscoa": "03-28", "Dia das Mães": "05-09", "Dia dos Pais": "08-08", "Natal": "12-25"} {
		if got[name] != want {
			t.Errorf("%s: %s, want %s", name, got[name], want)
		}
	}
}
