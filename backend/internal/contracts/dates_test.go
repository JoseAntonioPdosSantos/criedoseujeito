package contracts

import "testing"

// RN-12: the calendar of months, not of 30 days; a contract of the 31st returns to the 31st.
func TestAnniversaries(t *testing.T) {
	for _, c := range []struct {
		from   string
		months int
		want   string
	}{{"2027-01-31", 1, "2027-02-28"}, {"2028-01-31", 1, "2028-02-29"}, {"2028-02-29", 12, "2029-02-28"}, {"2027-12-31", 2, "2028-02-29"}} {
		if got := AddMonths(c.from, c.months); got != c.want {
			t.Errorf("%s + %d = %s, want %s", c.from, c.months, got, c.want)
		}
	}
	day := "2027-01-31"
	for _, want := range []string{"2027-02-28", "2027-03-31", "2027-04-30", "2027-05-31"} {
		if day = Anniversary("2027-01-31", day, 1); day != want {
			t.Fatalf("anniversary = %s, want %s", day, want)
		}
	}
	if got := MonthlyCents(Annual, 14290); got != 1191 {
		t.Errorf("a twelfth of 142,90 = %d", got)
	}
}
