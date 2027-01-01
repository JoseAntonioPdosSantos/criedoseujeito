package painel

// The buying side (decision 0073): the shop's page of needs, quotes and joint purchases, and the supplier's portal,
// with an identity of its own. Server pages without script. Off unless turned on.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/supply"
)

//go:embed supply_pages.html
var supplyFile embed.FS

var supplyPages = template.Must(template.New("").Funcs(template.FuncMap{
	"date": discover.Date,
	"reais": func(v any) string {
		switch x := v.(type) {
		case int64:
			return discover.Reais(x)
		case *int64:
			if x != nil {
				return discover.Reais(*x)
			}
		}
		return "não informado"
	},
	"qty":  supply.Amount,
	"dict": func(id string, units []string) map[string]any { return map[string]any{"ID": id, "Units": units} },
	"when": func(t time.Time) string { return t.Format("02/01/2006") },
	"states": func(s string) string {
		return map[string]string{"OPEN": "Aberto", "ACCEPTED": "Aceito", "CANCELLED": "Cancelado", "EXPIRED": "Vencido", "SENT": "Enviada",
			"WITHDRAWN": "Retirada", "NOT_CHOSEN": "Não escolhida", "MET": "Mínimo atingido", "NOT_MET": "Mínimo não atingido", "ACTIVE": "Você participa"}[s]
	},
}).ParseFS(supplyFile, "supply_pages.html"))

const supplierCookie = "__Host-mc_supplier"

var units = []string{"kg", "g", "L", "ml", "un"}

func (s *server) render(w http.ResponseWriter, r *http.Request, t *template.Template, name string, status int, view any) {
	pageHeaders(w)
	w.WriteHeader(status)
	if err := t.ExecuteTemplate(w, name, view); err != nil {
		s.Log.Error(name+" page", "requestId", comum.Info(r).ID, "error", err)
	}
}

func notFound(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
}

func (s *server) supplyOwner(w http.ResponseWriter, r *http.Request) (identity.Principal, bool) {
	if !feature.On(r.Context(), s.Pool, feature.Supply) {
		notFound(w, r)
		return identity.Principal{}, false
	}
	return s.pageOf(w, r, identity.RoleOwner)
}

// period is the one asked in the address, by default the next 14 days of the shop.
func (s *server) period(r *http.Request, tx pgx.Tx) (from, to time.Time, err error) {
	if from, err = shopToday(r.Context(), tx); err != nil {
		return
	}
	to = from.AddDate(0, 0, 13)
	a, errA := time.Parse("2006-01-02", r.URL.Query().Get("inicio"))
	b, errB := time.Parse("2006-01-02", r.URL.Query().Get("fim"))
	if errA == nil && errB == nil && !b.Before(a) && b.Sub(a) < supply.MaxDays*24*time.Hour {
		from, to = a, b
	}
	return
}

func (s *server) showSupply(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem string) {
	view := map[string]any{"Problem": problem, "Saved": r.URL.Query().Get("salvo") != "", "Action": pageAction("/painel/insumos", p),
		"Shop": p.TenantID, "Units": units, "Search": r.URL.Query().Get("insumo")}
	current, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	sheets := current.Includes(func(f plans.Features) bool { return f.Sheets })
	group := feature.On(r.Context(), s.Pool, feature.SupplyGroup)
	now := time.Now()
	err = db.ReadTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		from, to, err := s.period(r, tx)
		if err != nil {
			return err
		}
		view["From"], view["To"] = from.Format("2006-01-02"), to.Format("2006-01-02")
		if sheets {
			if view["Plan"], err = supply.Forecast(r.Context(), tx, from, to); err != nil {
				return err
			}
		}
		if q := r.URL.Query().Get("insumo"); q != "" {
			if view["Offers"], err = supply.Offers(r.Context(), tx, q, "", "", nil, now); err != nil {
				return err
			}
		}
		view["Requests"], err = supply.Requests(r.Context(), tx, now)
		return err
	})
	if err == nil && group {
		var lots []supply.Lot
		lots, err = supply.Lots(r.Context(), s.Pool, p.TenantID)
		view["Group"], view["Lots"] = true, lots
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.render(w, r, supplyPages, "shop", status, view)
}

func (s *server) supplyPage(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.supplyOwner(w, r); ok {
		s.showSupply(w, r, p, http.StatusOK, "")
	}
}

// refusal is what a refused change of supplies says, and with which status.
func refusal(err error) (int, string, bool) {
	var field *supply.FieldError
	var cost *costing.FieldError
	switch {
	case errors.As(err, &field):
		return http.StatusUnprocessableEntity, field.Message, true
	case errors.As(err, &cost):
		return http.StatusUnprocessableEntity, cost.Message, true
	case errors.Is(err, supply.ErrConsent):
		return http.StatusConflict, "Informe nome e telefone e autorize o envio deles ao fornecedor.", true
	case errors.Is(err, supply.ErrTerms):
		return http.StatusConflict, "Leia e aceite as condições atuais da compra coletiva.", true
	case errors.Is(err, supply.ErrQuota):
		return http.StatusConflict, "Você chegou ao limite. Encerre algum antes de criar outro.", true
	case errors.Is(err, supply.ErrState), errors.Is(err, supply.ErrChanged), errors.Is(err, supply.ErrNotFound):
		return http.StatusConflict, "Isso mudou ou já não é possível. Confira abaixo.", true
	}
	return 0, "", false
}

func (s *server) supplyAction(w http.ResponseWriter, r *http.Request) {
	p, ok := s.supplyOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showSupply(w, r, p, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	action := f.Get("action")
	if (action == "join" || action == "leave") && !feature.On(r.Context(), s.Pool, feature.SupplyGroup) {
		notFound(w, r)
		return
	}
	now := time.Now()
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		switch action {
		case "ask":
			qty, kind, ok := supply.ParseAmount(f.Get("qty"), f.Get("unit"))
			if !ok {
				return &supply.FieldError{Field: "qty", Message: "Informe a quantidade e a unidade."}
			}
			_, err := supply.Ask(r.Context(), tx, p.UserID, supply.Request{Item: f.Get("item"), Kind: kind, QtyMilli: qty,
				City: f.Get("city"), UF: f.Get("uf"), NeededBy: f.Get("needed")}, now)
			return err
		case "accept":
			version, _ := strconv.Atoi(f.Get("version"))
			return supply.Accept(r.Context(), tx, f.Get("request"), f.Get("quote"), version, f.Get("name"), f.Get("phone"), f.Get("share") != "", now)
		case "cancel":
			return supply.Cancel(r.Context(), tx, f.Get("request"))
		case "join":
			if f.Get("agree") == "" {
				return supply.ErrTerms
			}
			packs, _ := strconv.Atoi(f.Get("packs"))
			return supply.Join(r.Context(), tx, p.UserID, f.Get("lot"), f.Get("terms"), packs, now)
		case "leave":
			return supply.Leave(r.Context(), tx, f.Get("lot"), now)
		}
		return supply.ErrNotFound
	})
	if status, message, refused := refusal(err); refused {
		s.showSupply(w, r, p, status, message)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, pageAction("/painel/insumos", p)+"&salvo=1", http.StatusSeeOther)
}

// The supplier's portal.

func supplierToken(r *http.Request) string {
	c, err := r.Cookie(supplierCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func setSupplierCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{Name: supplierCookie, Value: value, Path: "/", MaxAge: maxAge, HttpOnly: true, Secure: true, SameSite: http.SameSiteStrictMode})
}

func (s *server) showPortal(w http.ResponseWriter, r *http.Request, who supply.Supplier, status int, problem string) {
	view := map[string]any{"Problem": problem, "Saved": r.URL.Query().Get("salvo") != "", "Who": who, "Units": units}
	if who.ID != "" {
		now := time.Now()
		err := supply.AsSupplier(r.Context(), s.Pool, who.ID, func(tx pgx.Tx) (err error) {
			if view["Offers"], err = supply.SupplierOffers(r.Context(), tx, who.ID); err != nil {
				return err
			}
			view["Requests"], err = supply.SupplierRequests(r.Context(), tx, who.ID, now)
			return err
		})
		if err == nil && feature.On(r.Context(), s.Pool, feature.SupplyGroup) {
			view["Lots"], err = supply.SupplierLots(r.Context(), s.Pool, who.ID)
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		view["Today"] = now.Format("2006-01-02")
	}
	s.render(w, r, supplyPages, "portal", status, view)
}

func (s *server) portal(w http.ResponseWriter, r *http.Request) {
	if !feature.On(r.Context(), s.Pool, feature.Supply) {
		notFound(w, r)
		return
	}
	who, err := supply.Session(r.Context(), s.Pool, supplierToken(r))
	if err != nil && !errors.Is(err, supply.ErrNotFound) {
		s.Fail(w, r, err)
		return
	}
	s.showPortal(w, r, who, http.StatusOK, "")
}

// terms reads the commercial terms of a form of the supplier.
func terms(get func(string) string, today time.Time) (supply.Terms, costing.Kind, error) {
	var t supply.Terms
	pack, kind, ok := supply.ParseAmount(get("pack"), get("unit"))
	price, priceOK := amount(get("price"))
	freight, freightOK := amount(get("freight"))
	if !ok || !priceOK || price == nil || !freightOK {
		return t, kind, &supply.FieldError{Field: "terms", Message: "Informe embalagem, unidade, preço e, se houver, o frete."}
	}
	t.PackMilli, t.PriceCents, t.FreightCents, t.ValidUntil = pack, *price, freight, get("valid")
	t.MinPacks, _ = strconv.Atoi(get("min"))
	t.LeadDays, _ = strconv.Atoi(get("lead"))
	return t, kind, nil
}

func (s *server) portalAction(w http.ResponseWriter, r *http.Request) {
	if !feature.On(r.Context(), s.Pool, feature.Supply) {
		notFound(w, r)
		return
	}
	if !form(w, r) {
		s.showPortal(w, r, supply.Supplier{}, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	if f.Get("action") == "login" {
		ip := comum.ClientIP(r)
		key := "supplier|" + ip + "|" + strings.ToLower(strings.TrimSpace(f.Get("email")))
		if !s.ByIP.Allow(ip) || !s.ByLogin.Allow(key) {
			s.showPortal(w, r, supply.Supplier{}, http.StatusTooManyRequests, tooMany)
			return
		}
		token, err := supply.SignIn(r.Context(), s.Pool, f.Get("email"), f.Get("password"))
		if errors.Is(err, supply.ErrCredentials) {
			s.showPortal(w, r, supply.Supplier{}, http.StatusUnauthorized, "E-mail ou senha incorretos.")
			return
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		s.ByLogin.Reset(key)
		setSupplierCookie(w, token, int(supply.SessionTTL.Seconds()))
		http.Redirect(w, r, "/fornecedor", http.StatusSeeOther)
		return
	}
	who, err := supply.Session(r.Context(), s.Pool, supplierToken(r))
	if errors.Is(err, supply.ErrNotFound) {
		s.showPortal(w, r, supply.Supplier{}, http.StatusUnauthorized, "Entre para continuar.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if f.Get("action") == "logout" {
		if err := supply.SignOut(r.Context(), s.Pool, supplierToken(r)); err != nil {
			s.Fail(w, r, err)
			return
		}
		setSupplierCookie(w, "", -1)
		http.Redirect(w, r, "/fornecedor", http.StatusSeeOther)
		return
	}
	now := time.Now()
	err = supply.AsSupplier(r.Context(), s.Pool, who.ID, func(tx pgx.Tx) error {
		switch f.Get("action") {
		case "offer":
			t, kind, err := terms(f.Get, now)
			if err != nil {
				return err
			}
			return supply.AddOffer(r.Context(), tx, who.ID, f.Get("item"), kind, t, now)
		case "withdraw-offer":
			return supply.WithdrawOffer(r.Context(), tx, who.ID, f.Get("offer"))
		case "quote":
			t, _, err := terms(f.Get, now)
			if err != nil {
				return err
			}
			return supply.Send(r.Context(), tx, who.ID, f.Get("request"), f.Get("conditions"), t, now)
		case "withdraw":
			return supply.Withdraw(r.Context(), tx, who.ID, f.Get("request"))
		}
		return supply.ErrNotFound
	})
	if status, message, refused := refusal(err); refused {
		s.showPortal(w, r, who, status, message)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, "/fornecedor?salvo=1", http.StatusSeeOther)
}

func (s *server) registerSupply(mux comum.Mux) {
	mux.HandleFunc("GET /painel/insumos", s.supplyPage)
	mux.HandleFunc("POST /painel/insumos", s.supplyAction)
	mux.HandleFunc("GET /fornecedor", s.portal)
	mux.HandleFunc("POST /fornecedor", s.portalAction)
	mux.HandleFunc("GET /fornecedor/estilo.css", stylesheet)
}
