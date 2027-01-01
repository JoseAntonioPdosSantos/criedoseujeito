package painel

// The shop's side of the requests for a quote (decision 0071): a server page for the owner.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/rfq"
)

//go:embed quotes_page.html
var quotesFile embed.FS

var quotesPage = template.Must(template.New("").Funcs(template.FuncMap{
	"date": discover.Date,
	"reais": func(v any) string {
		switch x := v.(type) {
		case int64:
			return discover.Reais(x)
		case *int64:
			return discover.Reais(*x)
		}
		return ""
	},
}).ParseFS(quotesFile, "quotes_page.html"))

// amount reads "1.234,56" or "1234.56" as cents; empty is nil.
func amount(s string) (*int64, bool) {
	s = strings.TrimSpace(s)
	if s == "" {
		return nil, true
	}
	if strings.Contains(s, ",") {
		s = strings.Replace(strings.ReplaceAll(s, ".", ""), ",", ".", 1)
	}
	v, err := strconv.ParseFloat(s, 64)
	if err != nil || !(v >= 0 && v <= 1_000_000) {
		return nil, false
	}
	cents := int64(v*100 + 0.5)
	return &cents, true
}

func (s *server) quotesOwner(w http.ResponseWriter, r *http.Request) (identity.Principal, bool) {
	if !feature.On(r.Context(), s.Pool, feature.RFQ) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return identity.Principal{}, false
	}
	return s.pageOf(w, r, identity.RoleOwner)
}

func (s *server) showQuotes(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem string) {
	view := map[string]any{"Problem": problem, "Saved": r.URL.Query().Get("salvo") != "", "Action": pageAction("/painel/orcamentos", p),
		"States": map[string]string{"SENT": "Enviada", "WITHDRAWN": "Retirada", "ACCEPTED": "Aceita: responda", "NOT_CHOSEN": "Não escolhida", "CONFIRMED": "Confirmada por você", "DECLINED": "Recusada por você"}}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		in, err := rfq.TakesPart(r.Context(), tx)
		if err != nil {
			return err
		}
		view["In"] = in
		list, err := rfq.Opportunities(r.Context(), tx, time.Now())
		if errors.Is(err, rfq.ErrNotIn) {
			view["NotListed"] = true
			return nil
		}
		view["Opportunities"] = list
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	pageHeaders(w)
	w.WriteHeader(status)
	if err := quotesPage.ExecuteTemplate(w, "page", view); err != nil {
		s.Log.Error("quotes page", "requestId", comum.Info(r).ID, "error", err)
	}
}

func (s *server) quotes(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.quotesOwner(w, r); ok {
		s.showQuotes(w, r, p, http.StatusOK, "")
	}
}

func (s *server) quoteAction(w http.ResponseWriter, r *http.Request) {
	p, ok := s.quotesOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showQuotes(w, r, p, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	action := f.Get("action")
	price, priceOK := amount(f.Get("price"))
	fee, feeOK := amount(f.Get("fee"))
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		switch action {
		case "join", "leave":
			return rfq.SetPart(r.Context(), tx, action == "join")
		case "propose":
			if !priceOK || !feeOK || price == nil {
				return &rfq.FieldError{Field: "priceCents", Message: "Informe o valor em reais."}
			}
			return rfq.Propose(r.Context(), tx, p.UserID, rfq.Proposal{RequestID: f.Get("request"), PriceCents: *price, DeliveryCents: fee, Description: f.Get("description")}, time.Now())
		}
		return rfq.Answer(r.Context(), tx, f.Get("request"), action)
	})
	var field *rfq.FieldError
	switch {
	case errors.As(err, &field):
		s.showQuotes(w, r, p, http.StatusUnprocessableEntity, field.Message)
	case errors.Is(err, rfq.ErrQuota):
		s.showQuotes(w, r, p, http.StatusConflict, "Este pedido já recebeu o máximo de propostas.")
	case errors.Is(err, rfq.ErrState), errors.Is(err, rfq.ErrNotIn):
		s.showQuotes(w, r, p, http.StatusConflict, "Isso já não é possível. Confira abaixo.")
	case errors.Is(err, rfq.ErrNotFound):
		s.showQuotes(w, r, p, http.StatusNotFound, "Pedido de orçamento não encontrado.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		http.Redirect(w, r, pageAction("/painel/orcamentos", p)+"&salvo=1", http.StatusSeeOther)
	}
}

func (s *server) registerQuotes(mux comum.Mux) {
	mux.HandleFunc("GET /painel/orcamentos", s.quotes)
	mux.HandleFunc("POST /painel/orcamentos", s.quoteAction)
}
