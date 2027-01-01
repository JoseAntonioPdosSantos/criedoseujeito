package admin

import (
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/billing"
	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/guide"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/tenant"
)

const adminCookie = "__Host-mc_admin"

func adminToken(r *http.Request) string {
	c, err := r.Cookie(adminCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func setAdminCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: adminCookie, Value: value, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: true, SameSite: http.SameSiteStrictMode,
	})
}

// admin requires the session of someone who runs the platform. A shop's
// session never opens it, and this one never opens a shop.
func (s *server) admin(next func(http.ResponseWriter, *http.Request, identity.Admin)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		a, err := s.Identity.AdminAuthenticate(r.Context(), adminToken(r))
		if errors.Is(err, identity.ErrNoSession) {
			comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Entre novamente")
			return
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		comum.Info(r).UserID = a.UserID
		next(w, r, a)
	})
}

func (s *server) adminLogin(w http.ResponseWriter, r *http.Request) {
	var body struct{ Email, Password string }
	if !comum.Decode(w, r, &body) {
		return
	}
	ip := comum.ClientIP(r)
	key := "admin|" + ip + "|" + strings.ToLower(strings.TrimSpace(body.Email))
	if !s.ByIP.Allow(ip) || !s.ByLogin.Allow(key) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	token, a, err := s.Identity.AdminLogin(r.Context(), body.Email, body.Password)
	if errors.Is(err, identity.ErrCredentials) {
		comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "E-mail ou senha incorretos")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.ByLogin.Reset(key)
	setAdminCookie(w, token, int(identity.AdminSessionTTL.Seconds()))
	comum.WriteJSON(w, http.StatusOK, map[string]string{"email": a.Email})
}

func (s *server) adminLogout(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	if err := s.Identity.AdminLogout(r.Context(), adminToken(r)); err != nil {
		s.Fail(w, r, err)
		return
	}
	setAdminCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) adminMe(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	out := map[string]any{"email": a.Email}
	// The menu shows the curation of the guide only when it is on (decision 0059).
	if on, err := guide.On(r.Context(), s.Pool); err != nil {
		s.Log.Error("read the guide switch", "error", err)
	} else if on {
		out["guide"] = true
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

type shopRow struct {
	ID         string    `json:"id"`
	Slug       string    `json:"slug"`
	Name       string    `json:"name"`
	OwnerName  string    `json:"ownerName"`
	OwnerEmail string    `json:"ownerEmail"`
	Status     string    `json:"status"`
	Source     string    `json:"source"`
	CreatedAt  time.Time `json:"createdAt"`
	Billing    string    `json:"billing"`
	Plan       string    `json:"plan"`
	PriceCents int       `json:"priceCents"`
	PeriodEnd  string    `json:"periodEnd"`
	Orders30   int       `json:"orders30"`
	Sold30     int64     `json:"soldCents30"`
	// When the shop is to be deleted, and whether the platform is who asked.
	RemovalOn         *time.Time `json:"removalOn,omitempty"`
	RemovalByPlatform bool       `json:"removalByPlatform,omitempty"`
}

// adminShops lists the shops, newest first, with a search and a status filter,
// 50 at a time. Counts by status come with it for the header.
func (s *server) adminShops(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	q := r.URL.Query()
	limit := 50
	offset, _ := strconv.Atoi(q.Get("offset"))
	offset = max(0, offset)
	search := strings.TrimSpace(q.Get("q"))
	if len(search) > 80 {
		search = search[:80]
	}
	status, billingFilter := q.Get("status"), q.Get("billing")
	rows, err := s.Pool.Query(r.Context(), `
		SELECT t.id, t.slug, t.display_name, t.owner_name, coalesce(o.email, ''), t.status, t.signup_source, t.created_at,
		       coalesce(b.billing, ''), coalesce(b.plan, ''), coalesce(b.price_cents, 0), coalesce(to_char(b.period_end, 'YYYY-MM-DD'), ''),
		       coalesce(d.orders, 0), coalesce(d.cents, 0), CASE WHEN t.erased_at IS NULL THEN t.deletion_due_at END, t.deletion_by_platform
		FROM tenant t
		LEFT JOIN `+billing.Source("$6")+` b ON b.tenant_id = t.id
		LEFT JOIN LATERAL (
		  SELECT sum(orders)::int AS orders, sum(confirmed_cents)::bigint AS cents FROM shop_daily
		  WHERE tenant_id = t.id AND day > $6::date - 30) d ON true
		LEFT JOIN LATERAL (
		  SELECT u.email FROM membership m JOIN app_user u ON u.id = m.user_id
		  WHERE m.tenant_id = t.id AND m.role = 'OWNER' AND m.status = 'ACTIVE' ORDER BY m.created_at LIMIT 1) o ON true
		WHERE ($1 = '' AND t.erased_at IS NULL OR t.status = $1) -- removed shops only when asked for
		  AND ($5 = '' OR b.billing = $5 OR ($5 = 'EM_DEBITO' AND b.billing IN ('EM_ATRASO', 'INADIMPLENTE')))
		  AND ($2 = '' OR t.display_name ILIKE '%' || $2 || '%' OR t.slug ILIKE '%' || $2 || '%' OR o.email ILIKE '%' || $2 || '%')
		ORDER BY t.created_at DESC, t.id LIMIT $3 OFFSET $4`, status, escapeLike(search), limit+1, offset, billingFilter, clock.Today())
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	defer rows.Close()
	out := struct {
		Shops   []shopRow      `json:"shops"`
		More    bool           `json:"more"`
		Counts  map[string]int `json:"counts"`
		Created map[string]int `json:"createdSince"`
	}{Shops: []shopRow{}, Counts: map[string]int{}, Created: map[string]int{}}
	for rows.Next() {
		var x shopRow
		if err := rows.Scan(&x.ID, &x.Slug, &x.Name, &x.OwnerName, &x.OwnerEmail, &x.Status, &x.Source, &x.CreatedAt,
			&x.Billing, &x.Plan, &x.PriceCents, &x.PeriodEnd, &x.Orders30, &x.Sold30, &x.RemovalOn, &x.RemovalByPlatform); err != nil {
			s.Fail(w, r, err)
			return
		}
		out.Shops = append(out.Shops, x)
	}
	if rows.Err() != nil {
		s.Fail(w, r, rows.Err())
		return
	}
	if len(out.Shops) > limit {
		out.Shops, out.More = out.Shops[:limit], true
	}
	counts, err := s.Pool.Query(r.Context(), `SELECT status, count(*) FROM tenant WHERE erased_at IS NULL GROUP BY status`)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	defer counts.Close()
	for counts.Next() {
		var st string
		var n int
		if err := counts.Scan(&st, &n); err != nil {
			s.Fail(w, r, err)
			return
		}
		out.Counts[st] = n
	}
	var week, month int
	if err := s.Pool.QueryRow(r.Context(), `
		SELECT count(*) FILTER (WHERE created_at > now() - interval '7 days'),
		       count(*) FILTER (WHERE created_at > now() - interval '30 days') FROM tenant WHERE erased_at IS NULL`).Scan(&week, &month); err != nil {
		s.Fail(w, r, err)
		return
	}
	out.Created["7d"], out.Created["30d"] = week, month
	comum.WriteJSON(w, http.StatusOK, out)
}

func escapeLike(s string) string {
	return strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(s)
}

// adminCreateShop opens a shop for someone, from inside the platform. The
// first password is made here and shown once; the owner changes it later.
func (s *server) adminCreateShop(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var in struct{ ShopName, OwnerName, Email string }
	if !comum.Decode(w, r, &in) {
		return
	}
	password := identity.Generate()
	userID := identity.NewUserID()
	hash, err := identity.HashPassword(userID, password)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	slug, err := tenant.Register(r.Context(), s.Pool, tenant.Signup{
		ShopName: in.ShopName, OwnerName: in.OwnerName, Email: in.Email, PasswordHash: hash, Source: tenant.SourceAdmin,
		Details: tenant.Details{NewUserID: userID}})
	var field *tenant.FieldError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
		return
	case errors.Is(err, tenant.ErrEmailTaken):
		comum.Problem(w, r, http.StatusConflict, "EMAIL_TAKEN", "Este e-mail já tem cadastro.")
		return
	case errors.Is(err, plans.ErrClosed), errors.Is(err, plans.ErrUnknown):
		comum.Problem(w, r, http.StatusConflict, "DEFAULT_PLAN_CLOSED", "O plano das lojas novas está fechado. Reabra-o em Planos, sem data de fim, ou escolha outro.")
		return
	case err != nil:
		s.Fail(w, r, err)
		return
	}
	s.SeedShop(r, slug)
	comum.WriteJSON(w, http.StatusCreated, map[string]string{"slug": slug, "email": strings.ToLower(strings.TrimSpace(in.Email)), "password": password})
}

func (s *server) adminShopStatus(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	var in struct{ Status string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.Status != "ATIVA" && in.Status != "SUSPENSA" {
		s.FieldProblem(w, r, "status", "Use ATIVA ou SUSPENSA.")
		return
	}
	var done bool
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		done, err = tenant.SetStatus(r.Context(), tx, r.PathValue("id"), in.Status)
		return err
	}); err != nil {
		if strings.Contains(err.Error(), "invalid input syntax for type uuid") {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada")
			return
		}
		s.Fail(w, r, err)
		return
	}
	if !done {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Loja não encontrada ou encerrada")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
