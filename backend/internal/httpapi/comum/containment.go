package comum

import (
	"net/http"

	"criedoseujeito/api/internal/containment"
)

// On says whether a containment switch is on; when it is not it answers a neutral sentence (decision 0061).
func (s *Server) On(w http.ResponseWriter, r *http.Request, feature string) bool {
	if containment.On(r.Context(), s.Pool, feature) {
		return true
	}
	Problem(w, r, http.StatusServiceUnavailable, "FEATURE_UNAVAILABLE",
		"Isto não está disponível agora. Os seus pedidos continuam normalmente nas lojas.")
	return false
}

// Record keeps the trail of a sensitive action. A failure to keep it is logged and changes nothing.
func (s *Server) Record(r *http.Request, accountID, event string, ok bool) {
	if err := s.Accounts.Record(r.Context(), accountID, event, ok, Info(r).ID); err != nil {
		s.Log.Error("record a sensitive action", "requestId", Info(r).ID, "event", event, "error", err)
	}
}
