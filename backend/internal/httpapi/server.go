// Package httpapi puts the areas of the API together in one handler.
package httpapi

import (
	"log/slog"
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/httpapi/admin"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/httpapi/loja"
	"criedoseujeito/api/internal/httpapi/painel"
	"criedoseujeito/api/internal/httpapi/usuario"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/web"
)

// WhatsApp is the part of the session manager the API drives.
type WhatsApp = comum.WhatsApp

// New builds the API handler.
func New(pool *pgxpool.Pool, links *attendance.Links, wa WhatsApp, store *photos.Store, log *slog.Logger) (http.Handler, error) {
	base, err := comum.NewServer(pool, links, wa, store, log)
	if err != nil {
		return nil, err
	}
	mux := http.NewServeMux()
	register(mux, base)
	web.Register(mux)

	// Rejects state-changing requests coming from another site (CSRF).
	cop := http.NewCrossOriginProtection()
	cop.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Origem não permitida")
	}))
	return base.Observe(cop.Handler(mux)), nil
}

// register adds the API's routes: the health checks and those of each area.
func register(mux comum.Mux, base *comum.Server) {
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	mux.HandleFunc("GET /readyz", base.Ready)
	usuario.Register(mux, base)
	loja.Register(mux, base)
	painel.Register(mux, base)
	admin.Register(mux, base)
}
