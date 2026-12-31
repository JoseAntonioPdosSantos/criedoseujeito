package comum

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"mime"
	"net"
	"net/http"
	"os"
	"strconv"
	"time"

	"criedoseujeito/api/internal/whatsapp"
)

const maxBody = 64 << 10

// WhatsApp is what the API asks of the worker that keeps the sessions.
type WhatsApp interface {
	Status(ctx context.Context, tenantID string) whatsapp.Status
	List(ctx context.Context, tenantID string) ([]whatsapp.Connection, error)
	Pair(ctx context.Context, tenantID, label string) (whatsapp.Connection, error)
	Rename(ctx context.Context, tenantID, id, label string) (whatsapp.Connection, error)
	Logout(ctx context.Context, tenantID, id string) error
	Send(ctx context.Context, tenantID, phone, text string) error
}

type ctxKey int

const requestKey ctxKey = 0

// RequestInfo is filled along the request and logged at the end.
type RequestInfo struct{ ID, TenantID, UserID string }

func Info(r *http.Request) *RequestInfo {
	if i, ok := r.Context().Value(requestKey).(*RequestInfo); ok {
		return i
	}
	return &RequestInfo{}
}

type statusWriter struct {
	http.ResponseWriter
	status int
}

func (w *statusWriter) WriteHeader(status int) {
	w.status = status
	w.ResponseWriter.WriteHeader(status)
}

// Observe adds the request id and security headers, recovers panics and logs
// one line per request. Bodies, cookies and query strings are never logged.
func (s *Server) Observe(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		i := &RequestInfo{ID: "req_" + rand.Text()}
		r = r.WithContext(context.WithValue(r.Context(), requestKey, i))
		sw := &statusWriter{ResponseWriter: w, status: http.StatusOK}
		h := sw.Header()
		h.Set("X-Request-Id", i.ID)
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Cache-Control", "no-store")
		defer func() {
			if v := recover(); v != nil {
				s.Log.Error("panic", "requestId", i.ID, "panic", v)
				Problem(sw, r, http.StatusInternalServerError, "INTERNAL", "Erro interno")
			}
			s.Log.Info("request", "requestId", i.ID, "method", r.Method, "route", r.Pattern,
				"status", sw.status, "tenantId", i.TenantID, "userId", i.UserID, "ms", time.Since(start).Milliseconds())
		}()
		next.ServeHTTP(sw, r)
	})
}

func (s *Server) Ready(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()
	if err := s.Pool.Ping(ctx); err != nil {
		Problem(w, r, http.StatusServiceUnavailable, "UNAVAILABLE", "Banco indisponível")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// ClientIP is the address the limits count. A request with a network address is
// taken at it. One without comes through the local socket, which only the proxy
// opens (decision 0038), and carries in X-Real-IP the address the proxy saw.
func ClientIP(r *http.Request) string {
	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil {
		return ip
	}
	if seen := r.Header.Get("X-Real-IP"); seen != "" {
		return seen
	}
	return r.RemoteAddr
}

// Decode reads a JSON body. Unknown fields are ignored, so a tenant id sent by
// the browser has nowhere to go.
func Decode(w http.ResponseWriter, r *http.Request, v any) bool {
	return DecodeUpTo(w, r, v, maxBody)
}

func DecodeUpTo(w http.ResponseWriter, r *http.Request, v any, limit int64) bool {
	if t, _, err := mime.ParseMediaType(r.Header.Get("Content-Type")); err != nil || t != "application/json" {
		Problem(w, r, http.StatusUnsupportedMediaType, "VALIDATION_ERROR", "Envie application/json")
		return false
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, limit)).Decode(v); err != nil {
		Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Corpo inválido")
		return false
	}
	return true
}

func WriteJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

// Problem answers with application/problem+json (docs/discovery/08 §9).
func Problem(w http.ResponseWriter, r *http.Request, status int, code, title string, details ...map[string]string) {
	body := map[string]any{"type": "about:blank", "title": title, "status": status, "code": code, "requestId": Info(r).ID}
	if len(details) > 0 {
		body["errors"] = details
	}
	w.Header().Set("Content-Type", "application/problem+json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func (s *Server) Fail(w http.ResponseWriter, r *http.Request, err error) {
	s.Log.Error("request failed", "requestId", Info(r).ID, "error", err)
	Problem(w, r, http.StatusInternalServerError, "INTERNAL", "Erro interno")
}

// loginsPerIP is how many sign-in attempts one address may make in 15 minutes.
// MC_LOGIN_IP_LIMIT raises it for the browser tests, which sign in from one address.
func loginsPerIP() int {
	if n, err := strconv.Atoi(os.Getenv("MC_LOGIN_IP_LIMIT")); err == nil && n >= 30 {
		return n
	}
	return 30
}

// linksPerIP is how many customer links one address may open in 15 minutes.
// MC_LINK_IP_LIMIT raises it for the browser tests, which open them all from one address.
func linksPerIP() int {
	if n, err := strconv.Atoi(os.Getenv("MC_LINK_IP_LIMIT")); err == nil && n >= 60 {
		return n
	}
	return 60
}
