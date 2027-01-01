package events

import "testing"

func TestTotalsSayWhatIsUnknown(t *testing.T) {
	v := func(n int64) *int64 { return &n }
	got := Add([]Standing{{State: Confirmed, ValueCents: v(100)}, {State: Waiting, ValueCents: v(50), DeliveryCents: v(10), Partial: true},
		{State: None}, {State: Dropped, ValueCents: v(999)}})
	if got != (Totals{ConfirmedCents: 100, PendingCents: 50, DeliveryCents: 10, Unknown: 3}) {
		t.Errorf("%+v", got)
	}
}
