package painel

import (
	"context"
	"criedoseujeito/api/internal/contracts"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"time"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/org"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/tenant"
)

// What a person does above a shop (decision 0043): their shops and companies, teams, invitations and franchise
// networks. The person routes need a session and no shop; who may do what is checked by package org.

func actor(r *http.Request, userID, email string) org.Actor {
	return org.Actor{UserID: userID, Email: email, RequestID: comum.Info(r).ID}
}

// person requires a session, whatever the shop.
func (s *server) person(next func(http.ResponseWriter, *http.Request, org.Actor)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p, err := s.Identity.Person(r.Context(), sessionToken(r))
		if errors.Is(err, identity.ErrNoSession) {
			comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Entre novamente")
			return
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		comum.Info(r).UserID = p.UserID
		next(w, r, actor(r, p.UserID, p.Email))
	})
}

// shopOwner is a route of a shop only its owner uses.
func (s *server) shopOwner(next func(http.ResponseWriter, *http.Request, identity.Principal, org.Actor)) http.Handler {
	return s.staff(func(w http.ResponseWriter, r *http.Request, p identity.Principal) {
		next(w, r, p, actor(r, p.UserID, p.Email))
	}, identity.RoleOwner)
}

func (s *server) orgError(w http.ResponseWriter, r *http.Request, err error) {
	var p *org.Problem
	switch {
	case errors.As(err, &p):
		s.FieldProblem(w, r, p.Field, p.Message)
	case errors.Is(err, org.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, org.ErrDenied):
		comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Seu perfil não permite esta ação")
	case errors.Is(err, org.ErrLimit):
		comum.Problem(w, r, http.StatusConflict, "SHOP_LIMIT", "Você chegou ao número de lojas liberado para a sua conta. Peça mais lojas para continuar.")
	case errors.Is(err, plans.ErrClosed), errors.Is(err, plans.ErrUnknown):
		s.Log.Error("new shop refused: the plan of new shops does not take them", "requestId", comum.Info(r).ID, "error", err)
		comum.Problem(w, r, http.StatusServiceUnavailable, "SIGNUP_UNAVAILABLE", "A abertura de novas lojas está indisponível no momento. Tente novamente mais tarde.")
	case errors.Is(err, org.ErrInvitation):
		comum.Problem(w, r, http.StatusGone, "INVITATION_INVALID", "Este convite não vale mais. Peça um novo a quem convidou você.")
	default:
		s.Fail(w, r, err)
	}
}

// seen is what the person can work on, with the shop to open when the page names none.
func (s *server) contexts(w http.ResponseWriter, r *http.Request, a org.Actor) {
	view, err := org.Seen(r.Context(), s.Pool, a.UserID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	person, err := s.Identity.Person(r.Context(), sessionToken(r))
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	current := ""
	for _, shop := range view.Shops {
		if shop.Open && (current == "" || shop.ID == person.SessionShop) {
			current = shop.ID
		}
	}
	comum.WriteJSON(w, http.StatusOK, struct {
		Email   string `json:"email"`
		Current string `json:"current"`
		org.Contexts
	}{a.Email, current, view})
}

// chooseShop remembers the shop of this page as the one to enter next time. It changes nothing for other tabs, which
// name their own shop on every request.
func (s *server) chooseShop(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	if err := s.Identity.Choose(r.Context(), p.UserID, p.TenantID); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) companyDetail(w http.ResponseWriter, r *http.Request, a org.Actor) {
	id := r.PathValue("id")
	team, err := org.CompanyTeam(r.Context(), s.Pool, a, id)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	statement, err := org.CompanyStatement(r.Context(), s.Pool, a, id)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"team": team, "statement": statement})
}

func (s *server) renameCompany(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		Name string `json:"name"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := org.Rename(r.Context(), s.Pool, a, r.PathValue("id"), in.Name); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// newShopOptions is what the screen of a new shop needs before asking anything.
func (s *server) newShopOptions(w http.ResponseWriter, r *http.Request, a org.Actor) {
	view, err := org.Seen(r.Context(), s.Pool, a.UserID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	offer, err := org.CurrentOffer(r.Context(), s.Pool)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	owned := slices.DeleteFunc(view.Companies, func(c org.Company) bool { return c.Role != org.CompanyOwner })
	comum.WriteJSON(w, http.StatusOK, map[string]any{"companies": owned, "quota": view.Quota, "offer": offer, "choosePlan": s.choosesPlan(r)})
}

func (s *server) createShop(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in org.NewShop
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byNewShop.Allow(a.UserID) {
		comum.TooMany(w, r, "Muitas lojas em pouco tempo. Tente de novo mais tarde.")
		return
	}
	if err := in.Check(); err != nil {
		s.orgError(w, r, err)
		return
	}
	in.Unpublished = s.Rules.Gate
	if in.CNPJ != "" && s.Companies.Registry != nil {
		company, err := s.Companies.Registry.Lookup(r.Context(), in.CNPJ)
		switch {
		case errors.Is(err, registry.ErrNotFound):
			s.FieldProblem(w, r, "cnpj", "Não encontramos esse CNPJ no cadastro. Confira os números.")
			return
		case err == nil:
			in.LegalName = company.LegalName
		}
		// The register being down does not stop the shop: the company is consulted again later.
	}
	made, err := org.AddShop(r.Context(), s.Pool, a, in)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	if made.New {
		s.SeedShop(r, made.Slug)
		s.afterSignup(r, made.Slug, tenant.Signup{Details: tenant.Details{Kind: made.Kind, CNPJ: made.CNPJ}})
	}
	status := http.StatusCreated
	if !made.New {
		status = http.StatusOK
	}
	out := map[string]string{"id": made.ID, "slug": made.Slug}
	if made.New && s.choosesPlan(r) {
		out["next"] = choosePlanPage
	}
	comum.WriteJSON(w, status, out)
}

func (s *server) askForMore(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := org.AskForMore(r.Context(), s.Pool, a, in.Reason); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
}

func (s *server) overview(w http.ResponseWriter, r *http.Request, a org.Actor) {
	days, _ := strconv.Atoi(r.URL.Query().Get("days"))
	out, err := org.Summarize(r.Context(), s.Pool, a.UserID, days, r.URL.Query().Get("shop"))
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// The team of the shop of the page.

func (s *server) team(w http.ResponseWriter, r *http.Request, p identity.Principal, a org.Actor) {
	out, err := org.ShopTeam(r.Context(), s.Pool, a, p.TenantID)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) removeMember(w http.ResponseWriter, r *http.Request, p identity.Principal, a org.Actor) {
	if err := org.Remove(r.Context(), s.Pool, a, p.TenantID, r.PathValue("user")); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) memberRole(w http.ResponseWriter, r *http.Request, p identity.Principal, a org.Actor) {
	var in struct {
		Role string `json:"role"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := org.SetRole(r.Context(), s.Pool, a, p.TenantID, r.PathValue("user"), in.Role); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Invitations.

// send records an invitation and takes it to the person: by e-mail when the system can, and then the link is not
// shown to whoever invited (it may open a new account). Without e-mail, the link comes back to be handed over, and
// only an account that already exists can use it.
func (s *server) send(w http.ResponseWriter, r *http.Request, a org.Actor, in org.Invite) {
	if !s.byInvite.Allow(a.UserID) {
		comum.TooMany(w, r, "Muitos convites em pouco tempo. Tente de novo mais tarde.")
		return
	}
	in.Mailed = s.Mail != nil
	sent, err := org.Create(r.Context(), s.Pool, a, in)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	// The token goes after the "#", which browsers do not send to servers; the address comes from the settings.
	link := s.Links.PublicURL() + "/painel/convite#" + sent.Token
	out := map[string]any{"id": sent.ID, "email": sent.Email, "mailed": in.Mailed}
	if !in.Mailed {
		out["link"] = link
		comum.WriteJSON(w, http.StatusCreated, out)
		return
	}
	who := sent.Inviter
	if who == "" {
		who = "Uma pessoa"
	}
	subject, what := "Convite — Crie do Seu Jeito", ""
	switch in.Kind {
	case org.ToShop:
		what = "para a equipe da loja " + sent.Target
	case org.ToCompany:
		what = "para acompanhar a empresa " + sent.Target
	case org.ToNetwork:
		what = "para vincular a sua loja à rede " + sent.Target
	case org.ToOwn:
		subject, what = "Transferência de loja — Crie do Seu Jeito", "para receber a loja "+sent.Target+" e passar a ser a pessoa responsável por ela"
	}
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 30*time.Second)
	defer cancel()
	text := who + " convidou você " + what + ".\n\nPara responder, abra este endereço:\n\n" + link +
		"\n\nEle vale até " + sent.Expires.UTC().Format("02/01/2006 15:04") + " (UTC) e só uma vez. Se você não esperava este convite, ignore a mensagem.\n"
	if err := s.Mail.Send(ctx, sent.Email, subject, text); err != nil {
		_ = org.NotMailed(ctx, s.Pool, sent.ID)
		s.Log.Error("invitation not sent", "requestId", comum.Info(r).ID, "error", strings.ReplaceAll(err.Error(), sent.Email, "…"))
		comum.Problem(w, r, http.StatusBadGateway, "EMAIL_NOT_SENT", "Não conseguimos enviar o e-mail. Confira o endereço e tente de novo.")
		return
	}
	comum.WriteJSON(w, http.StatusCreated, out)
}

func (s *server) inviteMember(w http.ResponseWriter, r *http.Request, p identity.Principal, a org.Actor) {
	in := org.Invite{Kind: org.ToShop, ShopID: p.TenantID}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.send(w, r, a, in)
}

// confirmPassword asks for the password again before something that cannot be taken back.
func (s *server) confirmPassword(w http.ResponseWriter, r *http.Request, userID, password string) bool {
	if !s.ByLogin.Allow("again|" + userID) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return false
	}
	ok, err := s.Identity.CheckPasswordOf(r.Context(), userID, password)
	if err != nil {
		s.Fail(w, r, err)
		return false
	}
	if !ok {
		s.FieldProblem(w, r, "password", "A senha não confere.")
		return false
	}
	s.ByLogin.Reset("again|" + userID)
	return true
}

func (s *server) transferShop(w http.ResponseWriter, r *http.Request, p identity.Principal, a org.Actor) {
	var in struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !comum.Decode(w, r, &in) || !s.confirmPassword(w, r, p.UserID, in.Password) {
		return
	}
	s.send(w, r, a, org.Invite{Kind: org.ToOwn, ShopID: p.TenantID, Email: in.Email})
}

func (s *server) inviteToCompany(w http.ResponseWriter, r *http.Request, a org.Actor) {
	in := org.Invite{Kind: org.ToCompany, CompanyID: r.PathValue("id")}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.send(w, r, a, in)
}

func (s *server) removeFromCompany(w http.ResponseWriter, r *http.Request, a org.Actor) {
	if err := org.RemoveFromCompany(r.Context(), s.Pool, a, r.PathValue("id"), r.PathValue("user")); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) withdrawInvitation(w http.ResponseWriter, r *http.Request, a org.Actor) {
	if err := org.Withdraw(r.Context(), s.Pool, a, r.PathValue("id")); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// lookInvitation says what a link is for, to whoever holds it: a POST, so that the token stays out of addresses.
func (s *server) lookInvitation(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Token string `json:"token"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byResetCheck.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	v, err := org.Look(r.Context(), s.Pool, in.Token)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	if !v.Mailed {
		v.HasAccount = false // the link was handed over by who invited, who must learn nothing about the address
	}
	// Who is signed in here, to tell whether the invitation is theirs.
	signedAs := ""
	if p, err := s.Identity.Person(r.Context(), sessionToken(r)); err == nil {
		signedAs = p.Email
	}
	comum.WriteJSON(w, http.StatusOK, struct {
		org.Invitation
		SignedAs string `json:"signedAs,omitempty"`
		Yours    bool   `json:"yours"`
	}{v, signedAs, strings.EqualFold(signedAs, v.Email)})
}

func (s *server) acceptInvitation(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		Token    string `json:"token"`
		Password string `json:"password"`
		org.Answer
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	v, err := org.Look(r.Context(), s.Pool, in.Token)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	if v.Kind == org.ToOwn && !s.confirmPassword(w, r, a.UserID, in.Password) {
		return
	}
	out, err := org.Accept(r.Context(), s.Pool, a, in.Token, in.Answer)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, s.afterAccept(r, out))
}

// endOldAccess takes from a shop that changed hands what the person who had it could still use from outside: the
// phones paired to WhatsApp and the key of the external agent.
// It reports whether every phone was disconnected.
func (s *server) endOldAccess(r *http.Request, shopID string) bool {
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 30*time.Second)
	defer cancel()
	connections, err := s.WhatsApp.List(ctx, shopID)
	if err != nil {
		s.Log.Error("whatsapp not read after a transfer", "requestId", comum.Info(r).ID, "error", err)
		return false
	}
	done := true
	for _, c := range connections {
		if err := s.WhatsApp.Logout(ctx, shopID, c.ID); err != nil {
			s.Log.Error("whatsapp kept after a transfer", "requestId", comum.Info(r).ID, "error", err)
			done = false
		}
	}
	return done
}

func (s *server) declineInvitation(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		Token string `json:"token"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := org.Decline(r.Context(), s.Pool, a, in.Token); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// registerInvited creates the account of someone invited by e-mail, and signs them in.
func (s *server) registerInvited(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Token       string `json:"token"`
		Name        string `json:"name"`
		Password    string `json:"password"`
		AcceptTerms bool   `json:"acceptTerms"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byReset.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	in.Name = strings.Join(strings.Fields(in.Name), " ")
	if n := len([]rune(in.Name)); len(strings.Fields(in.Name)) < 2 || n > 80 {
		s.FieldProblem(w, r, "name", "Informe seu nome completo.")
		return
	}
	if !in.AcceptTerms {
		s.FieldProblem(w, r, "acceptTerms", "Para criar a conta, aceite os termos de uso.")
		return
	}
	if _, err := org.Look(r.Context(), s.Pool, in.Token); err != nil {
		s.orgError(w, r, err)
		return
	}
	userID := identity.NewUserID()
	hash, err := identity.HashPassword(userID, in.Password)
	if err != nil {
		s.FieldProblem(w, r, "password", identity.ErrWeakPassword.Error())
		return
	}
	email, out, err := org.Register(r.Context(), s.Pool, in.Token, in.Name, userID, hash, comum.Info(r).ID)
	if err != nil {
		s.orgError(w, r, err)
		return
	}
	answer := s.afterAccept(r, out)
	token, _, err := s.Identity.Login(r.Context(), email, in.Password)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	setCookie(w, token, int(identity.SessionTTL.Seconds()))
	comum.WriteJSON(w, http.StatusCreated, answer)
}

// accepted is what changed, and whether something is left for the person to do.
type accepted struct {
	org.Accepted
	// CheckWhatsApp: a phone of who had the shop may still be paired.
	CheckWhatsApp bool `json:"checkWhatsApp,omitempty"`
}

func (s *server) afterAccept(r *http.Request, out org.Accepted) accepted {
	return accepted{Accepted: out, CheckWhatsApp: out.Kind == org.ToOwn && !s.endOldAccess(r, out.ShopID)}
}

// Franchise networks.

func (s *server) networks(w http.ResponseWriter, r *http.Request, a org.Actor) {
	out, err := org.ListNetworks(r.Context(), s.Pool, a.UserID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) requestNetwork(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		CompanyID string `json:"companyId"`
		Name      string `json:"name"`
		Evidence  string `json:"evidence"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := org.RequestNetwork(r.Context(), s.Pool, a, in.CompanyID, in.Name, in.Evidence); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
}

func (s *server) inviteToNetwork(w http.ResponseWriter, r *http.Request, a org.Actor) {
	in := org.Invite{Kind: org.ToNetwork, NetworkID: r.PathValue("id")}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.send(w, r, a, in)
}

func (s *server) addOwnUnit(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		ShopID string `json:"shopId"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := org.AddOwnUnit(r.Context(), s.Pool, a, r.PathValue("id"), in.ShopID); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
}

func (s *server) unlink(w http.ResponseWriter, r *http.Request, a org.Actor) {
	var in struct {
		Reason string `json:"reason"`
	}
	if r.ContentLength != 0 && !comum.Decode(w, r, &in) {
		return
	}
	if err := org.Unlink(r.Context(), s.Pool, a, r.PathValue("id"), in.Reason); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// choosePlanPage is where who just opened a shop chooses its plan (decision 0054), for the first shop or another.
const choosePlanPage = "/painel/plano?escolher=1"

// choosesPlan says whether the platform asks for that choice. Not knowing is not asking: the shop already has a plan.
func (s *server) choosesPlan(r *http.Request) bool {
	settings, err := contracts.ReadSettings(r.Context(), s.Pool)
	if err != nil {
		s.Log.Warn("commercial settings not read", "requestId", comum.Info(r).ID, "error", err)
	}
	return settings.ChoosePlanAtSignup
}
