package billing

import (
	"testing"
	"time"
)

func TestAMonthNeverSpillsIntoTheNext(t *testing.T) {
	for _, c := range []struct {
		from   string
		months int
		want   string
	}{
		{"2027-01-31", 1, "2027-02-28"}, {"2027-03-31", 1, "2027-04-30"}, {"2028-02-29", 12, "2029-02-28"},
		{"2027-01-15", 2, "2027-03-15"}, {"2027-12-31", 2, "2028-02-29"},
	} {
		from, err := time.Parse(dateLayout, c.from)
		if err != nil {
			t.Fatal(err)
		}
		if got := addMonths(from, c.months).Format(dateLayout); got != c.want {
			t.Errorf("%s + %d = %s, want %s", c.from, c.months, got, c.want)
		}
	}
}
