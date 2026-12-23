package process

import (
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

// A body that arrives in pieces, slower than the server's limit.
type slow struct{ pieces int }

func (s *slow) Read(p []byte) (int, error) {
	if s.pieces == 0 {
		return 0, io.EOF
	}
	s.pieces--
	time.Sleep(100 * time.Millisecond)
	return copy(p, "x"), nil
}

func TestASlowPictureIsNotCutOff(t *testing.T) {
	server := httptest.NewUnstartedServer(Patient(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if _, err := io.ReadAll(r.Body); err != nil {
			w.WriteHeader(http.StatusRequestTimeout)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})))
	server.Config.ReadTimeout, server.Config.WriteTimeout = 200*time.Millisecond, 300*time.Millisecond
	server.Start()
	defer server.Close()
	send := func(kind string) int {
		req, _ := http.NewRequest(http.MethodPut, server.URL, &slow{pieces: 6})
		req.Header.Set("Content-Type", kind)
		res, err := server.Client().Do(req)
		if err != nil {
			return 0
		}
		res.Body.Close()
		return res.StatusCode
	}
	if code := send("image/jpeg"); code != http.StatusNoContent {
		t.Errorf("picture: %d", code)
	}
	if code := send("application/json"); code == http.StatusNoContent {
		t.Error("anything else must keep the short limit")
	}
}
