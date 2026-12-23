package proxy

import (
	"net/http"
	"testing"
)

func TestCallerBelievesTheHeaderOnlyFromInFront(t *testing.T) {
	for _, c := range []struct{ peer, header, value, want string }{
		{"172.26.0.1:5000", "", "203.0.113.7", "172.26.0.1"},
		{"172.26.0.1:5000", "CF-Connecting-IP", "203.0.113.7", "203.0.113.7"},
		{"127.0.0.1:5000", "X-Forwarded-For", "198.51.100.9, 203.0.113.7", "203.0.113.7"},
		{"127.0.0.1:5000", "X-Forwarded-For", "nonsense", "127.0.0.1"},
		{"203.0.113.50:5000", "CF-Connecting-IP", "198.51.100.9", "203.0.113.50"},
	} {
		r := &http.Request{RemoteAddr: c.peer, Header: http.Header{}}
		name := c.header
		if name == "" {
			name = "CF-Connecting-IP"
		}
		r.Header.Set(name, c.value)
		if got := caller(r, c.header); got != c.want {
			t.Errorf("%+v: %s", c, got)
		}
	}
}
