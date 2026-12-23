// Package httpapi puts every area in one handler, which is how the tests go through the whole
// API. In service each area is a program of its own, behind the proxy (decision 0038).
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
	return base.Handler(func(mux *http.ServeMux) {
		register(mux, base)
		web.Register(mux, web.Areas...)
	}), nil
}

// register adds the API's routes: the health checks and those of each area.
func register(mux comum.Mux, base *comum.Server) {
	base.Health(mux)
	usuario.Register(mux, base)
	loja.Register(mux, base)
	painel.Register(mux, base)
	admin.Register(mux, base)
}
