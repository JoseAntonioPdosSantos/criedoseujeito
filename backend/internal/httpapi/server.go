// Package httpapi exposes the HTTP API.
package httpapi

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"log/slog"
	"mime"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/web"
	"criedoseujeito/api/internal/whatsapp"
)

const (
	sessionCookie = "__Host-mc_shop"
	maxBody       = 64 << 10
	maxCatalog    = 2 << 20 // a full catalogue: many groups of up to 200 options
)

// WhatsApp is the part of the session manager the API drives.
type WhatsApp interface {
	Status(tenantID string) whatsapp.Status
	List(tenantID string) []whatsapp.Connection
	Pair(tenantID, label string) (whatsapp.Connection, error)
	Rename(ctx context.Context, tenantID, id, label string) (whatsapp.Connection, error)
	Logout(ctx context.Context, tenantID, id string) error
	Send(ctx context.Context, tenantID, phone, text string) error
}

type server struct {
	links    *attendance.Links
	whatsapp WhatsApp
	byLink   *identity.Limiter
	byPrice  *identity.Limiter // price previews of customers
	byOrder  *identity.Limiter // submissions of customers
	byPhoto  *identity.Limiter // pictures sent by customers
	store    *photos.Store
	pool     *pgxpool.Pool
	identity *identity.Service
	accounts *account.Service // the customer's own account
	log      *slog.Logger
	// Failed logins are limited per address, and per address and email.
	byIP *identity.Limiter
	// byStore limits the data of the public shop, per address.
	byStore *identity.Limiter
	// byStoreAsset limits the pictures of the public shop, which come many at a time.
	byStoreAsset *identity.Limiter
	// The codes the shop's WhatsApp sends to visitors: per address, per phone and per shop.
	byCodeIP, byCodePhone, byCodeShop *identity.Limiter
	byProductPhoto                    *identity.Limiter // photos of products sent by a shop
	// The import keys (0037): calls and photos per key, and keys that fail, per address.
	byImport, byImportPhoto, byImportFail *identity.Limiter
	byLogin                               *identity.Limiter
	// Signups: per address, and all together.
	bySignup    *identity.Limiter
	bySignupAll *identity.Limiter
}

// New builds the API handler.
func New(pool *pgxpool.Pool, links *attendance.Links, wa WhatsApp, store *photos.Store, log *slog.Logger) (http.Handler, error) {
	ids, err := identity.New(pool)
	if err != nil {
		return nil, err
	}
	accounts, err := account.New(pool)
	if err != nil {
		return nil, err
	}
	s := &server{
		pool: pool, identity: ids, accounts: accounts, log: log, links: links, whatsapp: wa, store: store,
		byLink:         identity.NewLimiter(60, 15*time.Minute),
		byPrice:        identity.NewLimiter(600, 15*time.Minute),
		byOrder:        identity.NewLimiter(20, 15*time.Minute),
		byPhoto:        identity.NewLimiter(12, 15*time.Minute),
		byIP:           identity.NewLimiter(loginsPerIP(), 15*time.Minute),
		byStore:        identity.NewLimiter(1200, 15*time.Minute),
		byStoreAsset:   identity.NewLimiter(6000, 15*time.Minute),
		byProductPhoto: identity.NewLimiter(60, 15*time.Minute),
		byImport:       identity.NewLimiter(120, 15*time.Minute),
		byImportPhoto:  identity.NewLimiter(60, 15*time.Minute),
		byImportFail:   identity.NewLimiter(30, 15*time.Minute),
		byCodeIP:       identity.NewLimiter(10, time.Hour),
		byCodePhone:    identity.NewLimiter(3, time.Hour),
		byCodeShop:     identity.NewLimiter(300, 24*time.Hour),
		byLogin:        identity.NewLimiter(5, 15*time.Minute),
		bySignup:       identity.NewLimiter(signupsPerIP(), time.Hour),
		bySignupAll:    identity.NewLimiter(300, time.Hour),
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	mux.HandleFunc("GET /readyz", s.ready)
	mux.HandleFunc("POST /api/v1/shop/auth/login", s.login)
	mux.Handle("POST /api/v1/shop/auth/logout", s.staff(s.logout))
	mux.Handle("GET /api/v1/shop/me", s.staff(s.me))
	mux.Handle("PUT /api/v1/shop/me/timezone", s.staff(s.staffTimezone))
	mux.Handle("GET /api/v1/shop/plan", s.staff(s.shopPlan))
	mux.Handle("GET /api/v1/shop/settings", s.staff(s.getSettings))
	mux.Handle("PUT /api/v1/shop/settings", s.staff(s.putSettings, identity.RoleOwner))
	mux.Handle("PUT /api/v1/shop/timezone", s.staff(s.putShopTimezone, identity.RoleOwner))
	mux.Handle("GET /api/v1/shop/company", s.staff(s.getCompany, identity.RoleOwner))
	mux.Handle("PUT /api/v1/shop/company", s.staff(s.putCompany, identity.RoleOwner))

	owner, desk := identity.RoleOwner, identity.RoleAttendant
	mux.Handle("GET /api/v1/shop/menu", s.staff(s.getMenu, owner, desk))
	mux.Handle("PUT /api/v1/shop/menu", s.staff(s.putMenu, owner))
	mux.Handle("GET /api/v1/shop/flows", s.staff(s.listFlows, owner, desk))
	mux.Handle("POST /api/v1/shop/flows", s.staff(s.createFlow, owner))
	mux.Handle("GET /api/v1/shop/flows/{id}", s.staff(s.getFlow, owner, desk))
	mux.Handle("PUT /api/v1/shop/flows/{id}", s.staff(s.putFlow, owner))
	mux.Handle("DELETE /api/v1/shop/flows/{id}", s.staff(s.deleteFlow, owner))
	mux.Handle("PUT /api/v1/shop/whatsapp/connections/{id}/flow", s.staff(s.assignFlow, owner))
	mux.Handle("GET /api/v1/shop/costs/ingredients", s.staff(s.listIngredients, owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients", s.staff(s.createIngredient, owner))
	mux.Handle("GET /api/v1/shop/costs/ingredients/{id}", s.staff(s.getIngredient, owner))
	mux.Handle("PUT /api/v1/shop/costs/ingredients/{id}", s.staff(s.updateIngredient, owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients/{id}/deactivate", s.staff(s.setIngredientActive(false), owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients/{id}/reactivate", s.staff(s.setIngredientActive(true), owner))
	mux.Handle("GET /api/v1/shop/costs/refs", s.staff(s.costRefs, owner))
	mux.Handle("PUT /api/v1/shop/costs/consumption", s.staff(s.saveConsumption, owner))
	mux.Handle("PUT /api/v1/shop/costs/reference", s.staff(s.saveReference, owner))
	mux.Handle("POST /api/v1/shop/costs/evaluate", s.staff(s.evaluate, owner))
	mux.Handle("GET /api/v1/shop/costs/policy", s.staff(s.getPolicy, owner))
	mux.Handle("PUT /api/v1/shop/costs/policy", s.staff(s.savePolicy, owner))
	mux.Handle("POST /api/v1/shop/costs/simulate", s.staff(s.simulate, owner))
	mux.Handle("GET /api/v1/shop/costs/overview", s.staff(s.costOverview, owner))
	mux.Handle("GET /api/v1/shop/costs/closings", s.staff(s.listClosings, owner))
	mux.Handle("POST /api/v1/shop/costs/closings", s.staff(s.saveClosing, owner))
	mux.Handle("POST /api/v1/shop/costs/closings/preview", s.staff(s.previewClosing, owner))
	mux.Handle("PUT /api/v1/shop/costs/closings/{id}", s.staff(s.saveClosing, owner))
	mux.Handle("GET /api/v1/shop/costs/targets", s.staff(s.targets, owner))
	mux.Handle("GET /api/v1/shop/costs/sheets", s.staff(s.listSheets, owner))
	mux.Handle("POST /api/v1/shop/costs/sheets", s.staff(s.createSheet, owner))
	mux.Handle("GET /api/v1/shop/costs/sheets/{id}", s.staff(s.getSheet, owner))
	mux.Handle("PUT /api/v1/shop/costs/sheets/{id}", s.staff(s.updateSheet, owner))
	mux.Handle("POST /api/v1/shop/costs/sheets/{id}/deactivate", s.staff(s.setSheetActive(false), owner))
	mux.Handle("POST /api/v1/shop/costs/sheets/{id}/reactivate", s.staff(s.setSheetActive(true), owner))
	mux.Handle("GET /api/v1/shop/whatsapp", s.staff(s.whatsappList, owner))
	mux.Handle("POST /api/v1/shop/whatsapp/connections", s.staff(s.whatsappPair, owner))
	mux.Handle("PATCH /api/v1/shop/whatsapp/connections/{id}", s.staff(s.whatsappRename, owner))
	mux.Handle("DELETE /api/v1/shop/whatsapp/connections/{id}", s.staff(s.whatsappLogout, owner))
	mux.Handle("GET /api/v1/shop/links", s.staff(s.listLinks, owner, desk))
	mux.Handle("POST /api/v1/shop/links", s.staff(s.createLink, owner, desk))
	mux.Handle("PUT /api/v1/shop/links/{id}/limit", s.staff(s.setLimit, owner))
	mux.Handle("POST /api/v1/shop/links/{id}/erase", s.staff(s.eraseCustomer, owner))
	mux.Handle("POST /api/v1/shop/links/{id}/revoke", s.staff(s.revokeLink, owner, desk))
	mux.Handle("GET /api/v1/shop/catalog", s.staff(s.getCatalog, owner, desk))
	mux.Handle("GET /api/v1/shop/catalog/presets-review", s.staff(s.presetsReview, owner, desk))
	mux.Handle("POST /api/v1/shop/catalog/preset-estimate", s.staff(s.presetEstimate, owner))
	mux.Handle("PUT /api/v1/shop/catalog", s.staff(s.putCatalog, owner))
	mux.Handle("POST /api/v1/shop/catalog/publish", s.staff(s.publishCatalog, owner))
	mux.Handle("GET /api/v1/shop/library", s.staff(s.shopLibrary, owner, desk))
	mux.Handle("POST /api/v1/shop/library/{key}/add", s.staff(s.libraryAdd, owner))
	mux.Handle("GET /api/v1/shop/library/{key}/changes", s.staff(s.libraryChanges, owner, desk))
	mux.Handle("POST /api/v1/shop/library/{key}/apply", s.staff(s.libraryApply, owner))
	mux.Handle("GET /api/v1/shop/schedule", s.staff(s.getSchedule, owner, desk))
	mux.Handle("PUT /api/v1/shop/schedule", s.staff(s.putSchedule, owner))
	mux.Handle("POST /api/v1/shop/preview", s.staff(s.openPreview, owner))
	mux.Handle("GET /api/v1/shop/ready", s.staff(s.getReady, owner, desk))
	mux.Handle("PUT /api/v1/shop/ready/day", s.staff(s.putReadyDay, owner, desk))
	mux.Handle("POST /api/v1/shop/ready/stock", s.staff(s.moveReadyStock, owner, desk))
	mux.Handle("POST /api/v1/shop/ready/repeat", s.staff(s.repeatReady, owner, desk))
	mux.Handle("POST /api/v1/shop/ready/items", s.staff(s.saveReadyItem, owner))
	mux.Handle("PUT /api/v1/shop/ready/items/{id}", s.staff(s.saveReadyItem, owner))
	mux.Handle("GET /api/v1/shop/orders", s.staff(s.listOrders, owner, desk))
	mux.Handle("POST /api/v1/shop/orders/{id}/decision", s.staff(s.decideOrder, owner, desk))
	mux.Handle("GET /api/v1/shop/orders/{id}/photos/{photo}", s.staff(s.orderPhoto, owner, desk))
	mux.Handle("PUT /api/v1/shop/products/{id}/photo", s.staff(s.putProductPhoto, owner))
	mux.Handle("DELETE /api/v1/shop/products/{id}/photo", s.staff(s.deleteProductPhoto, owner))
	mux.Handle("GET /api/v1/shop/products/{id}/photo", s.staff(s.getProductPhoto, owner, desk))
	mux.Handle("GET /api/v1/shop/storefront-edit", s.staff(s.storefrontEdit, owner))
	mux.Handle("GET /api/v1/shop/theme", s.staff(s.getTheme, owner, desk))
	mux.Handle("GET /api/v1/shop/theme-templates", s.staff(s.shopThemes, owner))
	mux.Handle("GET /api/v1/shop/branding", s.staff(s.getBranding, owner, desk))
	mux.Handle("PUT /api/v1/shop/branding/draft", s.staff(s.putBrandingDraft, owner))
	mux.Handle("POST /api/v1/shop/branding/validate", s.staff(s.validateBranding, owner))
	mux.Handle("POST /api/v1/shop/branding/assets", s.staff(s.uploadBrandAsset, owner))
	mux.Handle("GET /api/v1/shop/branding/assets/{id}", s.staff(s.getBrandAsset, owner, desk))
	mux.Handle("POST /api/v1/shop/branding/publish", s.staff(s.publishBranding, owner))
	mux.Handle("POST /api/v1/shop/branding/restore", s.staff(s.restoreBranding, owner))
	mux.Handle("POST /api/v1/shop/branding/reset", s.staff(s.resetBranding, owner))
	mux.Handle("GET /api/v1/shop/onboarding", s.staff(s.onboarding, identity.RoleOwner))
	mux.HandleFunc("POST /api/v1/public/signup", s.signup)
	mux.HandleFunc("POST /api/v1/admin/auth/login", s.adminLogin)
	mux.Handle("POST /api/v1/admin/auth/logout", s.admin(s.adminLogout))
	mux.Handle("GET /api/v1/admin/me", s.admin(s.adminMe))
	mux.Handle("PUT /api/v1/admin/me/timezone", s.admin(s.adminTimezone))
	mux.Handle("GET /api/v1/admin/shops", s.admin(s.adminShops))
	mux.Handle("POST /api/v1/admin/shops", s.admin(s.adminCreateShop))
	mux.Handle("POST /api/v1/admin/shops/{id}/status", s.admin(s.adminShopStatus))
	mux.Handle("GET /api/v1/admin/templates", s.admin(s.adminTemplates))
	mux.Handle("POST /api/v1/admin/templates", s.admin(s.adminSaveTemplate))
	mux.Handle("GET /api/v1/admin/templates/{key}", s.admin(s.adminTemplate))
	mux.Handle("PUT /api/v1/admin/templates/{key}", s.admin(s.adminSaveTemplate))
	mux.Handle("GET /api/v1/admin/templates/{key}/versions/{version}", s.admin(s.adminTemplateVersion))
	mux.Handle("GET /api/v1/admin/defaults", s.admin(s.adminDefaults))
	mux.Handle("GET /api/v1/admin/defaults/{key}", s.admin(s.adminDefault))
	mux.Handle("PUT /api/v1/admin/defaults/{key}", s.admin(s.adminSaveDefault))
	mux.Handle("GET /api/v1/admin/plans", s.admin(s.adminPlans))
	mux.Handle("POST /api/v1/admin/plans", s.admin(s.adminCreatePlan))
	mux.Handle("PUT /api/v1/admin/plans/{code}", s.admin(s.adminEditPlan))
	mux.Handle("POST /api/v1/admin/plans/{code}/active", s.admin(s.adminPlanActive))
	mux.Handle("GET /api/v1/admin/theme-templates", s.admin(s.adminThemes))
	mux.Handle("POST /api/v1/admin/theme-templates", s.admin(s.adminCreateTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/validate", s.admin(s.adminValidateTheme))
	mux.Handle("GET /api/v1/admin/theme-templates/{id}", s.admin(s.adminTheme))
	mux.Handle("PUT /api/v1/admin/theme-templates/{id}/draft", s.admin(s.adminSaveThemeDraft))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/publish", s.admin(s.adminPublishTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/duplicate", s.admin(s.adminDuplicateTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/archive", s.admin(s.adminArchiveTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/restore", s.admin(s.adminRestoreTheme))
	mux.Handle("GET /api/v1/admin/theme-templates/{id}/revisions", s.admin(s.adminThemeRevisions))
	mux.Handle("GET /api/v1/admin/summary", s.admin(s.adminSummary))
	mux.Handle("GET /api/v1/admin/shops/{id}", s.admin(s.adminShopDetail))
	mux.Handle("POST /api/v1/admin/shops/{id}/import-key", s.admin(s.adminIssueImportKey))
	mux.Handle("GET /api/v1/admin/shops/{id}/import-key", s.admin(s.adminImportKey))
	mux.Handle("DELETE /api/v1/admin/shops/{id}/import-key", s.admin(s.adminRevokeImportKey))
	// What an external agent does to set a shop up, with an import key (decision 0037).
	mux.Handle("GET /api/v1/import/capabilities", s.agent(s.importCapabilities))
	mux.Handle("PUT /api/v1/import/profile", s.agent(s.importProfile))
	mux.Handle("POST /api/v1/import/photos", s.agent(s.importPhoto))
	mux.Handle("POST /api/v1/import/brand/logo", s.agent(s.importLogo))
	mux.Handle("POST /api/v1/import/products/preview", s.agent(s.importProductsPreview))
	mux.Handle("PUT /api/v1/import/products", s.agent(s.importProductsCommit))
	mux.Handle("GET /api/v1/import/status", s.agent(s.importStatus))
	mux.Handle("POST /api/v1/import/theme/analyze", s.agent(s.importThemeAnalyze))
	mux.Handle("PUT /api/v1/import/theme", s.agent(s.importThemeApply))
	mux.Handle("POST /api/v1/admin/shops/{id}/payments", s.admin(s.adminPayment))
	mux.Handle("PUT /api/v1/admin/shops/{id}/subscription", s.admin(s.adminSubscription))
	mux.HandleFunc("GET /api/v1/public/shops/{slug}", s.storefront)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/branding/assets/{id}", s.storefrontAsset)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/products", s.storefrontProducts)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/products/{id}/photo", s.storefrontPhoto)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/code", s.storefrontCode)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/session", s.storefrontSession)
	mux.HandleFunc("GET /api/v1/public/branding", s.publicBranding)
	mux.HandleFunc("GET /api/v1/public/branding/assets/{id}", s.publicBrandAsset)
	mux.HandleFunc("POST /api/v1/public/photos", s.uploadPhoto)
	mux.HandleFunc("DELETE /api/v1/public/photos/{id}", s.deletePhoto)
	mux.HandleFunc("POST /api/v1/public/availability", s.availability)
	mux.HandleFunc("POST /api/v1/public/orders", s.submitOrder)
	mux.HandleFunc("GET /api/v1/public/ready", s.publicReady)
	mux.HandleFunc("POST /api/v1/public/ready/orders", s.reserveReady)
	mux.HandleFunc("GET /api/v1/public/orders", s.customerOrders)
	mux.HandleFunc("GET /api/v1/public/catalog", s.publicCatalog)
	mux.HandleFunc("POST /api/v1/public/price-preview", s.pricePreview)
	mux.HandleFunc("POST /api/v1/public/sessions", s.openLink)
	mux.HandleFunc("GET /api/v1/public/me", s.customerMe)
	// The customer's account: it enters with a link the system sent, or with the
	// e-mail and password the person registered.
	mux.HandleFunc("POST /api/v1/account/login", s.accountLogin)
	mux.HandleFunc("POST /api/v1/account/logout", s.accountLogout)
	mux.HandleFunc("GET /api/v1/account/me", s.accountMe)
	mux.HandleFunc("PUT /api/v1/account/profile", s.accountProfile)
	mux.HandleFunc("PUT /api/v1/account/timezone", s.accountTimezone)
	mux.HandleFunc("PUT /api/v1/account/credentials", s.accountCredentials)
	mux.HandleFunc("POST /api/v1/account/photo", s.accountPhoto)
	mux.HandleFunc("GET /api/v1/account/photo", s.accountPhotoShow)
	mux.HandleFunc("DELETE /api/v1/account/photo", s.accountPhotoRemove)
	mux.HandleFunc("GET /api/v1/account/shops", s.accountShops)
	mux.HandleFunc("POST /api/v1/account/shops/{slug}/open", s.accountOpenShop)
	mux.HandleFunc("DELETE /api/v1/account", s.accountDelete)
	web.Register(mux)

	// Rejects state-changing requests coming from another site (CSRF).
	cop := http.NewCrossOriginProtection()
	cop.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		problem(w, r, http.StatusForbidden, "FORBIDDEN", "Origem não permitida")
	}))
	return s.observe(cop.Handler(mux)), nil
}

type ctxKey int

const requestKey ctxKey = 0

// requestInfo is filled along the request and logged at the end.
type requestInfo struct{ id, tenantID, userID string }

func info(r *http.Request) *requestInfo {
	if i, ok := r.Context().Value(requestKey).(*requestInfo); ok {
		return i
	}
	return &requestInfo{}
}

type statusWriter struct {
	http.ResponseWriter
	status int
}

func (w *statusWriter) WriteHeader(status int) {
	w.status = status
	w.ResponseWriter.WriteHeader(status)
}

// observe adds the request id and security headers, recovers panics and logs
// one line per request. Bodies, cookies and query strings are never logged.
func (s *server) observe(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		i := &requestInfo{id: "req_" + rand.Text()}
		r = r.WithContext(context.WithValue(r.Context(), requestKey, i))
		sw := &statusWriter{ResponseWriter: w, status: http.StatusOK}
		h := sw.Header()
		h.Set("X-Request-Id", i.id)
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Cache-Control", "no-store")
		defer func() {
			if v := recover(); v != nil {
				s.log.Error("panic", "requestId", i.id, "panic", v)
				problem(sw, r, http.StatusInternalServerError, "INTERNAL", "Erro interno")
			}
			s.log.Info("request", "requestId", i.id, "method", r.Method, "route", r.Pattern,
				"status", sw.status, "tenantId", i.tenantID, "userId", i.userID, "ms", time.Since(start).Milliseconds())
		}()
		next.ServeHTTP(sw, r)
	})
}

// staff requires a session and, when roles are given, one of them.
func (s *server) staff(next func(http.ResponseWriter, *http.Request, identity.Principal), roles ...identity.Role) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p, err := s.identity.Authenticate(r.Context(), sessionToken(r))
		if errors.Is(err, identity.ErrNoSession) {
			problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Entre novamente")
			return
		}
		if err != nil {
			s.fail(w, r, err)
			return
		}
		i := info(r)
		i.tenantID, i.userID = p.TenantID, p.UserID
		allowed := len(roles) == 0
		for _, role := range roles {
			allowed = allowed || p.Role == role
		}
		if !allowed {
			problem(w, r, http.StatusForbidden, "FORBIDDEN", "Seu perfil não permite esta ação")
			return
		}
		next(w, r, p)
	})
}

func (s *server) ready(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
	defer cancel()
	if err := s.pool.Ping(ctx); err != nil {
		problem(w, r, http.StatusServiceUnavailable, "UNAVAILABLE", "Banco indisponível")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) login(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decode(w, r, &body) {
		return
	}
	// RemoteAddr is the proxy's address once one is in front; trusting a
	// forwarded header is a deployment decision still to be made.
	ip := clientIP(r)
	key := ip + "|" + strings.ToLower(strings.TrimSpace(body.Email))
	if !s.byIP.Allow(ip) || !s.byLogin.Allow(key) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	token, p, err := s.identity.Login(r.Context(), body.Email, body.Password)
	if errors.Is(err, identity.ErrCredentials) {
		problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "E-mail ou senha incorretos")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	s.byLogin.Reset(key)
	setCookie(w, token, int(identity.SessionTTL.Seconds()))
	writeJSON(w, http.StatusOK, me(p))
}

func clientIP(r *http.Request) string {
	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return ip
}

func (s *server) logout(w http.ResponseWriter, r *http.Request, _ identity.Principal) {
	if err := s.identity.Logout(r.Context(), sessionToken(r)); err != nil {
		s.fail(w, r, err)
		return
	}
	setCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func me(p identity.Principal) map[string]any {
	return map[string]any{"email": p.Email, "role": p.Role}
}

func (s *server) me(w http.ResponseWriter, _ *http.Request, p identity.Principal) {
	writeJSON(w, http.StatusOK, me(p))
}

func (s *server) getSettings(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out tenant.Settings
	err := db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = tenant.Get(r.Context(), tx)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) putSettings(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in, out tenant.Settings
	if !decode(w, r, &in) {
		return
	}
	err := db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if err := tenant.Update(r.Context(), tx, in); err != nil {
			return err
		}
		if _, err := tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'SETTINGS_UPDATED', $2)`, p.UserID, info(r).id); err != nil {
			return err
		}
		out, err = tenant.Get(r.Context(), tx)
		return err
	})
	var field *tenant.FieldError
	if errors.As(err, &field) {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos",
			map[string]string{"field": field.Field, "message": field.Message})
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func sessionToken(r *http.Request) string {
	c, err := r.Cookie(sessionCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func setCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookie, Value: value, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
}

// decode reads a JSON body. Unknown fields are ignored, so a tenant id sent by
// the browser has nowhere to go.
func decode(w http.ResponseWriter, r *http.Request, v any) bool {
	return decodeUpTo(w, r, v, maxBody)
}

func decodeUpTo(w http.ResponseWriter, r *http.Request, v any, limit int64) bool {
	if t, _, err := mime.ParseMediaType(r.Header.Get("Content-Type")); err != nil || t != "application/json" {
		problem(w, r, http.StatusUnsupportedMediaType, "VALIDATION_ERROR", "Envie application/json")
		return false
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, limit)).Decode(v); err != nil {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Corpo inválido")
		return false
	}
	return true
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

// problem answers with application/problem+json (docs/discovery/08 §9).
func problem(w http.ResponseWriter, r *http.Request, status int, code, title string, details ...map[string]string) {
	body := map[string]any{"type": "about:blank", "title": title, "status": status, "code": code, "requestId": info(r).id}
	if len(details) > 0 {
		body["errors"] = details
	}
	w.Header().Set("Content-Type", "application/problem+json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func (s *server) fail(w http.ResponseWriter, r *http.Request, err error) {
	s.log.Error("request failed", "requestId", info(r).id, "error", err)
	problem(w, r, http.StatusInternalServerError, "INTERNAL", "Erro interno")
}

// signupsPerIP is how many shops one address may open in an hour. MC_SIGNUP_IP_LIMIT
// raises it for the browser tests, which open many shops from one address.
func signupsPerIP() int {
	if n, err := strconv.Atoi(os.Getenv("MC_SIGNUP_IP_LIMIT")); err == nil && n >= 10 {
		return n
	}
	return 10
}

// loginsPerIP is how many sign-in attempts one address may make in 15 minutes.
// MC_LOGIN_IP_LIMIT raises it for the browser tests, which sign in from one address.
func loginsPerIP() int {
	if n, err := strconv.Atoi(os.Getenv("MC_LOGIN_IP_LIMIT")); err == nil && n >= 30 {
		return n
	}
	return 30
}
