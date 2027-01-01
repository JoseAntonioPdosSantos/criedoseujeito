package connect

import (
	"net/http"
	"net/http/httptest"
	"net/netip"
	"net/url"
	"os"
	"strings"
	"testing"
	"time"
)

func TestNothingInsideTheNetworkIsADestination(t *testing.T) {
	t.Setenv("MC_WEBHOOK_TEST_HOSTS", "")
	for _, address := range []string{"http://example.com/x", "https://user:pw@example.com/", "ftp://example.com", "https://10.0.0.1/", "https://192.168.1.1/",
		"https://172.16.0.1/", "https://169.254.169.254/latest", "https://127.0.0.2/", "https://[fd00::1]/", "https://[fe80::1]/", "https://[::ffff:10.0.0.1]/",
		"https://100.64.0.1/", "https://[64:ff9b::a00:1]/", "https://[2002:a00:1::]/", "https://0.0.0.0/", "http://localhost:9/", "https://[::1]/", "https://127.0.0.1/"} {
		if _, err := Destination(address); err == nil {
			t.Errorf("accepted: %s", address)
		}
	}
	for _, ip := range []string{"10.1.2.3", "127.0.0.1", "::1", "224.0.0.1", "255.255.255.255", "::"} {
		if Public(netip.MustParseAddr(ip)) {
			t.Errorf("public: %s", ip)
		}
	}
	if u, err := Destination("https://example.com/hook"); err != nil || Released(u) {
		t.Errorf("a public address is kept, and not released: %v", err)
	}
}

// The name is not trusted: what it resolves to is checked when connecting, and a redirect is not followed.
func TestTheAddressIsCheckedWhenConnectingAndRedirectsAreNotFollowed(t *testing.T) {
	hits := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits++
		if r.URL.Path == "/redirect" {
			http.Redirect(w, r, "/elsewhere", http.StatusFound)
		}
	}))
	defer srv.Close()
	// localhost resolves inside the machine: a client that does not allow it must not connect.
	name := strings.Replace(srv.URL, "127.0.0.1", "localhost", 1)
	if res, err := client(false).Get(name); err == nil {
		res.Body.Close()
		t.Fatal("connected to this machine")
	}
	u, _ := url.Parse(srv.URL)
	t.Setenv("MC_WEBHOOK_TEST_HOSTS", u.Host)
	if err := post(t.Context(), srv.URL+"/redirect", []byte("{}"), "id", time.Now(), []string{"s"}); err == nil || hits != 1 {
		t.Errorf("redirect: %v, %d", err, hits)
	}
}

func TestASignatureHoldsForTheBodyAndForAShortWhile(t *testing.T) {
	now := time.Unix(1_800_000_000, 0)
	header := Sign([]byte(`{"a":1}`), now, "new", "old")
	for _, secret := range []string{"new", "old"} {
		if err := Verify(header, []byte(`{"a":1}`), secret, now.Add(time.Minute)); err != nil {
			t.Errorf("%s: %v", secret, err)
		}
	}
	if Verify(header, []byte(`{"a":2}`), "new", now) == nil || Verify(header, []byte(`{"a":1}`), "other", now) == nil ||
		Verify(header, []byte(`{"a":1}`), "new", now.Add(6*time.Minute)) == nil || Verify("", nil, "new", now) == nil {
		t.Error("accepted what it should not")
	}
}

// The kits of other systems check this same vector: the server signs it the same way.
func TestTheVectorOfTheKits(t *testing.T) {
	body, err := os.ReadFile("../../../sdk/testdata/body.json")
	if err != nil {
		t.Fatal(err)
	}
	want, err := os.ReadFile("../../../sdk/testdata/signature.txt")
	if err != nil {
		t.Fatal(err)
	}
	if got := Sign(body, time.Unix(1_800_000_000, 0), "whsec_exemplo"); got != string(want) {
		t.Errorf("%s != %s", got, want)
	}
}
