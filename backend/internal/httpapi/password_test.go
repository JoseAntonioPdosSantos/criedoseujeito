package httpapi_test

import (
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"testing"

	"golang.org/x/crypto/argon2"
)

// An account from before keeps entering, and its hash becomes one that carries the owner's id (decisions 0045 and 0046).
func TestAnOldPasswordHashIsReplacedAtSignIn(t *testing.T) {
	e := setup(t)
	salt := make([]byte, 16)
	rand.Read(salt)
	b64 := base64.RawStdEncoding.EncodeToString
	old := fmt.Sprintf("$argon2id$v=19$m=19456,t=2,p=1$%s$%s", b64(salt), b64(argon2.IDKey([]byte("senha-antiga-longa"), salt, 2, 19456, 1, 32)))
	e.exec(`UPDATE app_user SET password_hash = $1 WHERE email = 'a@exemplo.test'`, old)

	login := func(pass string) int {
		return e.do("POST", "/api/v1/shop/auth/login", `{"email":"a@exemplo.test","password":"`+pass+`"}`, nil).Code
	}
	if code := login("errada-7x"); code != http.StatusUnauthorized {
		t.Fatalf("wrong password: %d", code)
	}
	for i := range 2 {
		if code := login("senha-antiga-longa"); code != http.StatusOK {
			t.Fatalf("sign in %d: %d", i, code)
		}
	}
	if e.count(`SELECT count(*) FROM app_user WHERE email = 'a@exemplo.test' AND password_hash LIKE '$argon2id-pep$%'`) != 1 {
		t.Fatal("the hash was not replaced")
	}
	// Moved to another account, it opens nothing.
	e.exec(`UPDATE app_user SET password_hash = (SELECT password_hash FROM app_user WHERE email = 'a@exemplo.test') WHERE email = 'b@exemplo.test'`)
	if w := e.do("POST", "/api/v1/shop/auth/login", `{"email":"b@exemplo.test","password":"senha-antiga-longa"}`, nil); w.Code != http.StatusUnauthorized {
		t.Fatalf("a copied hash opened another account: %d", w.Code)
	}
}

func TestTheSignupPreviewSaysTheAddressThatWillBeUsed(t *testing.T) {
	e := setup(t)
	suggest := func(name string) (slug, wanted string) {
		var out struct{ Slug, Wanted string }
		w := e.do("GET", "/api/v1/public/signup/slug?name="+name, "", nil)
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		return out.Slug, out.Wanted
	}
	if s, w := suggest("Doce+Lua"); s != "doce-lua" || w != "doce-lua" {
		t.Errorf("free: %q %q", s, w)
	}
	if s, w := suggest("Loja+A"); s != "loja-a-2" || w != "loja-a" {
		t.Errorf("taken: %q %q", s, w)
	}
	// An address a shop keeps from before counts as taken.
	e.exec(`INSERT INTO tenant_old_slug (slug, tenant_id) VALUES ('loja-a-2', $1)`, e.ids["a"])
	if s, _ := suggest("Loja+A"); s != "loja-a-3" {
		t.Errorf("kept: %q", s)
	}
	if s, w := suggest("..."); s != "" || w != "" {
		t.Errorf("no name: %q %q", s, w)
	}
}
