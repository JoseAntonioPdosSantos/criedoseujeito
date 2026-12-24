package identity

import (
	"encoding/base64"
	"fmt"
	"strings"
	"testing"
	"time"
)

func TestPassword(t *testing.T) {
	owner, other := NewUserID(), NewUserID()
	if _, err := HashPassword(owner, "a1-b"); err == nil {
		t.Error("short password accepted")
	}
	hash, err := HashPassword(owner, "doce-7lua")
	if err != nil {
		t.Fatal(err)
	}
	for _, c := range []struct {
		user, password string
		want           bool
	}{{owner, "doce-7lua", true}, {strings.ToUpper(owner), "doce-7lua", true}, {owner, "doce-7luz", false}, {other, "doce-7lua", false}} {
		got, err := CheckPassword(hash, c.user, c.password)
		if err != nil || got != c.want {
			t.Errorf("check(%q, %q) = %v, %v", c.user, c.password, got, err)
		}
	}
	if next, err := Upgrade(hash, owner, "doce-7lua"); err != nil || next != "" {
		t.Errorf("a current hash was rewritten: %q %v", next, err)
	}
	if _, err := CheckPassword("texto-puro", owner, "x"); err == nil {
		t.Error("unreadable hash accepted")
	}
}

// A hash from before the owner's id still opens, and is replaced by one that carries it, even for a password the
// rules of today would refuse.
func TestOldHashesAreUpgraded(t *testing.T) {
	salt := []byte("0123456789abcdef")
	b64 := base64.RawStdEncoding.EncodeToString
	old := fmt.Sprintf("$argon2id$v=19$m=%d,t=%d,p=%d$%s$%s", argonMemory, argonTime, argonThreads, b64(salt),
		b64(derive("senha-antiga-longa", salt, argonTime, argonMemory, argonThreads, argonKeyLen)))
	owner := NewUserID()
	if ok, err := CheckPassword(old, owner, "senha-antiga-longa"); !ok || err != nil {
		t.Fatalf("old hash: %v %v", ok, err)
	}
	next, err := Upgrade(old, owner, "senha-antiga-longa")
	if err != nil || !strings.HasPrefix(next, "$argon2id-pep$") {
		t.Fatalf("upgrade: %q %v", next, err)
	}
	if ok, _ := CheckPassword(next, owner, "senha-antiga-longa"); !ok {
		t.Error("the new hash does not open")
	}
	if ok, _ := CheckPassword(next, NewUserID(), "senha-antiga-longa"); ok {
		t.Error("the new hash opens another account")
	}
}

// The hashes of the version before this one (id only) open and are replaced; without the secret, or with another, a
// current hash does not open.
func TestThePepper(t *testing.T) {
	owner := NewUserID()
	salt := []byte("0123456789abcdef")
	b64 := base64.RawStdEncoding.EncodeToString
	input, err := bind(boundScheme, owner, "doce-7lua")
	if err != nil {
		t.Fatal(err)
	}
	old := fmt.Sprintf("$argon2id-uid$v=19$m=%d,t=%d,p=%d$%s$%s", argonMemory, argonTime, argonThreads, b64(salt),
		b64(derive(input, salt, argonTime, argonMemory, argonThreads, argonKeyLen)))
	if ok, err := CheckPassword(old, owner, "doce-7lua"); !ok || err != nil {
		t.Fatalf("hash with the id only: %v %v", ok, err)
	}
	next, err := Upgrade(old, owner, "doce-7lua")
	if err != nil || !strings.HasPrefix(next, "$argon2id-pep$") {
		t.Fatalf("upgrade: %q %v", next, err)
	}

	right := pepper
	defer func() { pepper = right }()
	if err := UsePepper("curto"); err == nil {
		t.Error("a short secret was accepted")
	}
	if err := UsePepper("outro-segredo-0123456789-0123456789"); err != nil {
		t.Fatal(err)
	}
	if ok, _ := CheckPassword(next, owner, "doce-7lua"); ok {
		t.Error("opened with another secret")
	}
	pepper = nil
	if ok, err := CheckPassword(next, owner, "doce-7lua"); ok || err == nil {
		t.Error("opened without the secret")
	}
	if _, err := HashPassword(owner, "doce-7lua"); err == nil {
		t.Error("hashed without the secret")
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
