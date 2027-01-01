// Package comum is what the areas of the API share: the services they are built
// on, sessions and cookies, and the way of reading a request and answering it.
// It imports no area, and no area imports another.
package comum

import (
	"log/slog"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/antiabuse"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/mailer"
	"criedoseujeito/api/internal/phoneproof"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/protect"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/verify"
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

	// Trust and safety (decision 0042). Vault keeps private values; Rules say what publishing asks for.
	Vault     *verify.Vault
	Rules     safety.Rules
	Companies *safety.Companies
	Phone     verify.PhoneSender   // nil: phones cannot be confirmed
	Turnstile *antiabuse.Turnstile // nil: not configured
	PublicURL string               // where the system is reached, for links and QR codes
	// ShopDomain is where the shops' addresses are announced (MC_SHOP_DOMAIN); empty when there is none to announce.
	ShopDomain string
	// Gift is the consumer's gifts, tastes and declared allergies, off unless switched on (decision 0058).
	Gift *gift.Service
	// Protect is the kitchen's side of a declared restriction (decision 0069).
	Protect *protect.Service
	// Proof is the proof of a phone by a message sent to the platform (decision 0060).
	Proof *phoneproof.Service
}

// StaffCookie carries the session of a shop's staff.
const StaffCookie = "__Host-mc_shop"

// trustFromEnv sets up what depends on outside services: none is needed for the system to run.
func (s *Server) trustFromEnv() error {
	provider, err := registry.FromEnv()
	if err != nil {
		return err
	}
	if s.Phone, err = verify.PhoneSenderFromEnv(); err != nil {
		return err
	}
	if s.Turnstile, err = antiabuse.FromEnv(os.Getenv("MC_PUBLIC_URL")); err != nil {
		return err
	}
	s.PublicURL = strings.TrimRight(os.Getenv("MC_PUBLIC_URL"), "/")
	s.ShopDomain = shopDomain(os.Getenv("MC_SHOP_DOMAIN"), s.PublicURL)
	s.Companies = &safety.Companies{Pool: s.Pool, Registry: provider}
	s.Rules = safety.Rules{
		Gate:         os.Getenv("MC_PUBLICATION_GATE") != "off",
		RequireEmail: s.ConfirmEmail,
		RequirePhone: s.Phone != nil || os.Getenv("MC_REQUIRE_PHONE") == "on",
		ScoreBlocks:  os.Getenv("MC_TRUST_MODE") == "review",
	}
	return nil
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
	s := &Server{Vault: links.Vault, Mail: mail, ConfirmEmail: confirm,
		Pool: pool, Links: links, WhatsApp: wa, Store: store, Identity: ids, Accounts: accounts, Log: log,
		ByLink:  identity.NewDurable(pool, "link-ip", linksPerIP(), 15*time.Minute),
		ByIP:    identity.NewDurable(pool, "login-ip", loginsPerIP(), 15*time.Minute),
		ByLogin: identity.NewDurable(pool, "login", 5, 15*time.Minute),
		Gift:    gift.New(pool, links.Vault),
		Protect: protect.New(links.Vault, gift.New(pool, links.Vault)),
		Proof:   phoneproof.New(pool, links.Vault),
	}
	return s, s.trustFromEnv()
}
