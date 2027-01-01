// The e-mail of the customer's account (decision 0063): the confirmation of the address and "Esqueci a senha".
// A new password without the current one is set only through a link sent to the e-mail of the account.
package usuario

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// The same words whether there is an account or not.
const forgotSent = "Se houver uma conta com este e-mail, você receberá um link para criar uma nova senha."

// The token goes after the "#", which browsers send to no server, so it stays out of logs. The address comes from
// the settings, never from what the request says its host is.
func (s *server) emailLink(kind, token string) string {
	return s.Links.PublicURL() + "/conta#" + kind + "=" + token
}

// sendConfirmation sends the link that confirms the e-mail, best effort: what was asked for stands without it.
// With onlyIfNone nothing is sent while a link sent before still works. It says whether a message went.
func (s *server) sendConfirmation(r *http.Request, accountID string, onlyIfNone bool) bool {
	if s.Mail == nil {
		s.Log.Warn("e-mail to be confirmed and there is no way to send e-mail (MC_SMTP_URL or MC_MAIL_DIR)")
		return false
	}
	if !s.byConfirm.Allow(accountID) || !s.byConfirmIP.Allow(comum.ClientIP(r)) {
		return false
	}
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 15*time.Second)
	defer cancel()
	token, email, err := s.Accounts.StartConfirm(ctx, accountID, onlyIfNone)
	if err == nil && token != "" {
		err = s.Mail.Send(ctx, email, "Confirme o seu e-mail — Crie do Seu Jeito",
			"Uma conta foi criada ou alterada com este e-mail. Se foi você, abra este endereço e confirme:\n\n"+
				s.emailLink("confirmar", token)+
				"\n\nEle vale por 48 horas e só uma vez. Se não foi você, não confirme: apenas ignore esta mensagem.\n")
		if err != nil {
			// A mail server may repeat the address in what it says: it does not go to the log.
			s.Log.Error("e-mail confirmation not sent", "requestId", comum.Info(r).ID, "error", strings.ReplaceAll(err.Error(), email, "…"))
			return false
		}
		return true
	}
	if err != nil {
		s.Log.Error("e-mail confirmation not made", "requestId", comum.Info(r).ID, "error", err)
	}
	return false
}

func (s *server) accountEmailResend(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.loggedIn(w, r)
	if !ok {
		return
	}
	var in struct{}
	if !comum.Decode(w, r, &in) {
		return
	}
	if a.EmailVerified {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if s.Mail == nil {
		comum.Problem(w, r, http.StatusServiceUnavailable, "EMAIL_UNAVAILABLE", "Não foi possível enviar e-mail agora. Tente mais tarde.")
		return
	}
	if !s.sendConfirmation(r, a.ID, false) {
		comum.TooMany(w, r, "Não foi possível enviar agora. Aguarde um pouco antes de pedir outro link.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// accountEmailConfirm takes the link sent to the address. A POST, so that programs that open links in e-mails do
// not spend it. It opens no session.
func (s *server) accountEmailConfirm(w http.ResponseWriter, r *http.Request) {
	var in struct{ Token string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byToken.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	id, err := s.Accounts.ConfirmEmail(r.Context(), in.Token)
	switch {
	case errors.Is(err, account.ErrEmailToken):
		invalidEmailLink(w, r)
	case err != nil:
		s.Fail(w, r, err)
	default:
		s.Record(r, id, "email.confirm", true)
		w.WriteHeader(http.StatusNoContent)
	}
}

func invalidEmailLink(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusBadRequest, "INVALID_EMAIL_LINK", "Este link não é mais válido. Peça um novo.")
}

// accountForgot answers before looking anything up, so that neither what it says nor how long it takes tells
// whether there is an account. The looking up and the sending happen afterwards.
func (s *server) accountForgot(w http.ResponseWriter, r *http.Request) {
	var in struct{ Email string }
	if !comum.Decode(w, r, &in) {
		return
	}
	email := strings.ToLower(strings.TrimSpace(in.Email))
	if email == "" || len(email) > 254 {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Confira o e-mail")
		return
	}
	if !s.byForgotIP.Allow(comum.ClientIP(r)) || !s.byForgot.Allow(email) {
		comum.TooMany(w, r, "Muitos pedidos. Aguarde um pouco e tente de novo.")
		return
	}
	if s.Mail == nil {
		s.Log.Warn("password recovery asked for and there is no way to send e-mail (MC_SMTP_URL or MC_MAIL_DIR)")
		comum.Problem(w, r, http.StatusServiceUnavailable, "RECOVERY_UNAVAILABLE", "Não foi possível enviar o link. Tente mais tarde.")
		return
	}
	id, ctx := comum.Info(r).ID, context.WithoutCancel(r.Context())
	go s.sendReset(ctx, id, email)
	comum.WriteJSON(w, http.StatusAccepted, map[string]string{"message": forgotSent})
}

func (s *server) sendReset(ctx context.Context, requestID, typed string) {
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()
	token, email, err := s.Accounts.StartReset(ctx, typed)
	if err == nil && token != "" {
		err = s.Mail.Send(ctx, email, "Crie uma nova senha — Crie do Seu Jeito",
			"Para criar uma nova senha da sua conta, abra este endereço:\n\n"+s.emailLink("redefinir", token)+
				"\n\nEle vale por 30 minutos e só uma vez. Se você não pediu, ignore esta mensagem: sua senha continua a mesma.\n")
	}
	if err != nil {
		s.Log.Error("password reset link not sent", "requestId", requestID, "error", strings.ReplaceAll(err.Error(), typed, "…"))
	}
}

// accountResetCheck lets the page say at once that a link no longer works. It changes nothing.
func (s *server) accountResetCheck(w http.ResponseWriter, r *http.Request) {
	var in struct{ Token string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byToken.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	switch err := s.Accounts.CheckReset(r.Context(), in.Token); {
	case errors.Is(err, account.ErrEmailToken):
		invalidEmailLink(w, r)
	case err != nil:
		s.Fail(w, r, err)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) accountReset(w http.ResponseWriter, r *http.Request) {
	var in struct{ Token, Password string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byToken.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	if identity.CheckStrength(in.Password) != nil {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", identity.ErrWeakPassword.Error())
		return
	}
	id, err := s.Accounts.FinishReset(r.Context(), in.Token, in.Password)
	switch {
	case errors.Is(err, account.ErrEmailToken):
		invalidEmailLink(w, r)
	case err != nil:
		s.Fail(w, r, err)
	default:
		s.Record(r, id, "password.reset", true)
		// Every session ended, this browser's too.
		comum.SetAccountCookie(w, "", -1)
		w.WriteHeader(http.StatusNoContent)
	}
}

// accountSuggestions offers free handles made from the person's name, to who is logged in and has none.
func (s *server) accountSuggestions(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.loggedIn(w, r)
	if !ok {
		return
	}
	suggestions := []string{}
	if a.Handle == "" {
		if !s.bySuggest.Allow(a.ID) || !s.bySuggestIP.Allow(comum.ClientIP(r)) {
			comum.TooMany(w, r, "Muitas consultas. Aguarde um pouco e tente de novo.")
			return
		}
		var err error
		if suggestions, err = s.Accounts.SuggestHandles(r.Context(), a.Name); err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	w.Header().Set("Cache-Control", "no-store")
	comum.WriteJSON(w, http.StatusOK, map[string]any{"suggestions": suggestions})
}
