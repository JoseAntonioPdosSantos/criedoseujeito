// Package comum is what the areas of the API share: the services they are built
// on, sessions and cookies, and the way of reading a request and answering it.
// It imports no area, and no area imports another.
package comum

import (
	"log/slog"
	"net/http"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/mailer"
	"criedoseujeito/api/internal/photos"
)

// Mux is where an area registers its routes.
type Mux interface {
	Handle(pattern string, handler http.Handler)
	HandleFunc(pattern string, handler func(http.ResponseWriter, *http.Request))
}

// Server is what every area works with.
type Server struct {
	Pool     *pgxpool.Pool
	Links    *attendance.Links
	WhatsApp WhatsApp
	Store    *photos.Store
	Identity *identity.Service
	Accounts *account.Service // the customer's own account
	Log      *slog.Logger
	Mail     mailer.Sender // nil: the system cannot send e-mail
	// ConfirmEmail holds a signup until the code sent to the e-mail comes back. Off unless MC_SIGNUP_CONFIRM_EMAIL=on.
	ConfirmEmail bool

	// Sign-ins and links are attempted through more than one area, so these limits are shared.
	ByLink *identity.Limiter
	// Failed logins are limited per address, and per address and email.
	ByIP    *identity.Limiter
	ByLogin *identity.Limiter
}

// NewServer builds what the areas share.
func NewServer(pool *pgxpool.Pool, links *attendance.Links, wa WhatsApp, store *photos.Store, log *slog.Logger) (*Server, error) {
	mail, err := mailer.FromEnv()
	if err != nil {
		return nil, err
	}
	confirm := os.Getenv("MC_SIGNUP_CONFIRM_EMAIL") == "on"
	if confirm && mail == nil {
		log.Warn("no way to send e-mail (MC_SMTP_URL or MC_MAIL_DIR): signing up is unavailable")
	}
	ids, err := identity.New(pool)
	if err != nil {
		return nil, err
	}
	accounts, err := account.New(pool)
	if err != nil {
		return nil, err
	}
	return &Server{Mail: mail, ConfirmEmail: confirm,
		Pool: pool, Links: links, WhatsApp: wa, Store: store, Identity: ids, Accounts: accounts, Log: log,
		ByLink:  identity.NewLimiter(60, 15*time.Minute),
		ByIP:    identity.NewLimiter(loginsPerIP(), 15*time.Minute),
		ByLogin: identity.NewLimiter(5, 15*time.Minute),
	}, nil
}
