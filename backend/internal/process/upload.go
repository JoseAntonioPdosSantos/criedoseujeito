package process

import (
	"net/http"
	"strings"
	"time"
)

// UploadTime is how long a picture may take to arrive. The server's own limits are for small requests: a photo on
// a slow phone connection takes longer than they allow.
const UploadTime = 2 * time.Minute

// Patient gives a request that carries a picture more time than the others, in both directions: the write limit
// counts from the start of the request too.
func Patient(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		kind := r.Header.Get("Content-Type")
		if (r.Method == http.MethodPost || r.Method == http.MethodPut) &&
			(strings.HasPrefix(kind, "image/") || kind == "application/octet-stream") {
			control := http.NewResponseController(w)
			deadline := time.Now().Add(UploadTime)
			_ = control.SetReadDeadline(deadline)
			_ = control.SetWriteDeadline(deadline)
		}
		next.ServeHTTP(w, r)
	})
}
