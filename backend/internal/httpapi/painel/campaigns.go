package painel

// Opportunities and campaigns (decision 0070): the owner's server page. Approving asks the password again and
// queues exactly the text shown.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

//go:embed campaigns_page.html
var campaignsFile embed.FS

var campaignsPage = template.Must(template.New("").ParseFS(campaignsFile, "campaigns_page.html"))

// growthOwner is the owner of a shop whose function and plan allow it.
func (s *server) growthOwner(w http.ResponseWriter, r *http.Request) (identity.Principal, bool) {
	if !feature.On(r.Context(), s.Pool, feature.Growth) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return identity.Principal{}, false
	}
	p, ok := s.pageOf(w, r, identity.RoleOwner)
	if !ok {
		return p, false
	}
	current, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		s.Fail(w, r, err)
		return p, false
	}
	if err == nil && !current.Includes(growth.Included) {
		comum.Problem(w, r, http.StatusForbidden, "PLAN", "O seu plano não inclui campanhas.")
		return p, false
	}
	return p, true
}

func (s *server) showCampaigns(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem string) {
	view := map[string]any{"Problem": problem, "Saved": r.URL.Query().Get("salvo") != "", "Action": pageAction("/painel/campanhas", p),
		"States": map[string]string{"DRAFT": "Rascunho", "APPROVED": "Aprovada, na fila", "PAUSED": "Pausada", "CANCELLED": "Cancelada", "DONE": "Concluída", "EXPIRED": "Vencida"}}
	segments := map[string]string{}
	for _, x := range growth.Segments {
		segments[x.Code] = x.Label
	}
	view["Segments"] = segments
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if view["Opportunities"], err = growth.Opportunities(r.Context(), tx, time.Now()); err != nil {
			return err
		}
		if view["Sizes"], err = growth.Sizes(r.Context(), tx, time.Now()); err != nil {
			return err
		}
		view["Campaigns"], err = growth.List(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	pageHeaders(w)
	w.WriteHeader(status)
	if err := campaignsPage.ExecuteTemplate(w, "page", view); err != nil {
		s.Log.Error("campaigns page", "requestId", comum.Info(r).ID, "error", err)
	}
}

func (s *server) campaigns(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.growthOwner(w, r); ok {
		s.showCampaigns(w, r, p, http.StatusOK, "")
	}
}

func (s *server) campaignAction(w http.ResponseWriter, r *http.Request) {
	p, ok := s.growthOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showCampaigns(w, r, p, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	action := f.Get("action")
	if action == "approve" {
		key := "campaign|" + p.UserID
		if !s.ByLogin.Allow(key) {
			s.showCampaigns(w, r, p, http.StatusTooManyRequests, tooMany)
			return
		}
		right, err := s.Identity.CheckPasswordOf(r.Context(), p.UserID, f.Get("password"))
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !right {
			s.showCampaigns(w, r, p, http.StatusUnauthorized, "Senha incorreta.")
			return
		}
		s.ByLogin.Reset(key)
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		switch action {
		case "draft":
			days, _ := strconv.Atoi(f.Get("days"))
			_, err := growth.Draft(r.Context(), tx, p.UserID, growth.Input{Segment: f.Get("segment"), Subject: f.Get("subject"), Body: f.Get("body"), Days: days}, time.Now())
			return err
		case "approve":
			return growth.Approve(r.Context(), tx, f.Get("id"), p.UserID, f.Get("digest"), time.Now())
		}
		return growth.Move(r.Context(), tx, f.Get("id"), action)
	})
	var field *growth.FieldError
	switch {
	case errors.As(err, &field):
		s.showCampaigns(w, r, p, http.StatusUnprocessableEntity, field.Message)
	case errors.Is(err, growth.ErrSmall):
		s.showCampaigns(w, r, p, http.StatusConflict, "Esse público tem menos de 5 pessoas: não há envio.")
	case errors.Is(err, growth.ErrChanged), errors.Is(err, growth.ErrState):
		s.showCampaigns(w, r, p, http.StatusConflict, "A campanha mudou ou já não está nessa etapa. Confira abaixo.")
	case errors.Is(err, growth.ErrNotFound):
		s.showCampaigns(w, r, p, http.StatusNotFound, "Campanha não encontrada.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		http.Redirect(w, r, pageAction("/painel/campanhas", p)+"&salvo=1", http.StatusSeeOther)
	}
}

func (s *server) registerGrowth(mux comum.Mux) {
	mux.HandleFunc("GET /painel/campanhas", s.campaigns)
	mux.HandleFunc("POST /painel/campanhas", s.campaignAction)
}
