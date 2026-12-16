package identity

import (
	"testing"
	"time"
)

func TestPassword(t *testing.T) {
	if _, err := HashPassword("curta"); err == nil {
		t.Error("short password accepted")
	}
	if _, err := HashPassword("abc123"); err == nil {
		t.Error("six characters accepted: the minimum is ten")
	}
	if _, err := HashPassword("bolo-de-fuba-9"); err != nil {
		t.Errorf("a fair password refused: %v", err)
	}
	hash, err := HashPassword("senha-comprida-1")
	if err != nil {
		t.Fatal(err)
	}
	for password, want := range map[string]bool{"senha-comprida-1": true, "senha-comprida-2": false} {
		got, err := verifyPassword(hash, password)
		if err != nil || got != want {
			t.Errorf("verify(%q) = %v, %v", password, got, err)
		}
	}
	if _, err := verifyPassword("texto-puro", "x"); err == nil {
		t.Error("unreadable hash accepted")
	}
}

func TestLimiter(t *testing.T) {
	now := time.Unix(1000, 0)
	l := NewLimiter(2, time.Minute)
	l.now = func() time.Time { return now }
	got := []bool{l.Allow("k"), l.Allow("k"), l.Allow("k"), l.Allow("other")}
	now = now.Add(time.Minute)
	got = append(got, l.Allow("k"))
	want := []bool{true, true, false, true, true}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("attempts = %v, want %v", got, want)
		}
	}
}
