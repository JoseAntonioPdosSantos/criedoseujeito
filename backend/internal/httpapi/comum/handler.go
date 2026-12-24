package comum

import "net/http"

// Handler is what every program that answers requests has around its routes.
func (s *Server) Handler(register func(*http.ServeMux)) http.Handler {
	mux := http.NewServeMux()
	register(mux)
	// Rejects state-changing requests coming from another site (CSRF).
	cop := http.NewCrossOriginProtection()
	cop.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Origem não permitida")
	}))
	return s.Observe(cop.Handler(s.oldAddresses(mux)))
}

// Health adds the checks of a program: it is up, and it reaches the database.
func (s *Server) Health(mux Mux) {
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	mux.HandleFunc("GET /readyz", s.Ready)
}
