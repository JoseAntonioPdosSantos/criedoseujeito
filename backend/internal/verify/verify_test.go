package verify

import (
	"bytes"
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestVault(t *testing.T) {
	v, err := NewVault(strings.Repeat("ab", 32))
	if err != nil {
		t.Fatal(err)
	}
	sealed := v.Seal("52998224725", "user-1")
	if got, err := v.Open(sealed, "user-1"); err != nil || got != "52998224725" {
		t.Fatal(got, err)
	}
	if _, err := v.Open(sealed, "user-2"); err == nil {
		t.Fatal("moved to another owner")
	}
	if bytes.Contains(sealed, []byte("52998224725")) || !bytes.Equal(v.Mark("cpf", "1"), v.Mark("cpf", "1")) || bytes.Equal(v.Mark("cpf", "1"), v.Mark("phone", "1")) {
		t.Fatal("marks")
	}
	if _, err := NewVault("short"); err == nil {
		t.Fatal("short key")
	}
}

func TestCloudAPIContract(t *testing.T) {
	var body, auth, path string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw, _ := io.ReadAll(r.Body)
		body, auth, path = string(raw), r.Header.Get("Authorization"), r.URL.Path
	}))
	defer srv.Close()
	c := &CloudAPI{Base: srv.URL, PhoneID: "123", Token: "tk", Template: "codigo", Client: srv.Client()}
	if err := c.SendCode(context.Background(), "+5500900000000", "123456"); err != nil {
		t.Fatal(err)
	}
	if path != "/123/messages" || auth != "Bearer tk" || !strings.Contains(body, `"to":"5500900000000"`) || !strings.Contains(body, `"name":"codigo"`) || strings.Count(body, "123456") != 2 {
		t.Fatal(path, auth, body)
	}
}
