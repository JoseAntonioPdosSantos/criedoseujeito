package painel

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// The same words whether the account exists or not.
const recoverSent = "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha."

// recoverPassword answers before looking anything up, so that neither what it says nor how long it takes tells
// whether there is an account. The looking up and the sending happen afterwards.
func (s *server) recoverPassword(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email string `json:"email"`
	}
	if !comum.Decode(w, r, &body) {
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))
	if email == "" || len(email) > 254 || !strings.Contains(email, "@") {
		s.FieldProblem(w, r, "email", "Informe um e-mail válido.")
		return
	}
	if !s.byRecoverIP.Allow(comum.ClientIP(r)) || !s.byRecoverEmail.Allow(email) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	if s.Mail == nil {
		s.Log.Warn("password recovery asked for and there is no way to send e-mail (MC_SMTP_URL or MC_MAIL_DIR)")
		comum.Problem(w, r, http.StatusServiceUnavailable, "RECOVERY_UNAVAILABLE", "Não foi possível enviar o link. Tente novamente mais tarde.")
		return
	}
	id, ctx := comum.Info(r).ID, context.WithoutCancel(r.Context())
	go s.sendReset(ctx, id, email)
	comum.WriteJSON(w, http.StatusAccepted, map[string]string{"message": recoverSent})
}

func (s *server) sendReset(ctx context.Context, requestID, email string) {
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()
	token, address, err := s.Identity.StartReset(ctx, email)
	if err == nil && token != "" {
		// The token goes after the "#": browsers do not send that part to any server, so it stays out of logs.
		// The address comes from the settings, never from what the request says its host is.
		err = s.Mail.Send(ctx, address, "Redefina sua senha — Crie do Seu Jeito",
			"Para criar uma nova senha, abra este endereço:\n\n"+s.Links.PublicURL()+"/painel/redefinir#"+token+
				"\n\nEle vale por 30 minutos e só uma vez. Se você não pediu, ignore esta mensagem: sua senha continua a mesma.\n")
	}
	if err != nil {
		// A mail server may repeat the address in what it says: it does not go to the log.
		s.Log.Error("password reset link not sent", "requestId", requestID, "error", strings.ReplaceAll(err.Error(), email, "…"))
	}
}

// checkReset lets the page say at once that a link no longer works. A POST that changes nothing, so that the token
// stays out of addresses and programs that open links in e-mails do not spend it.
func (s *server) checkReset(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Token string `json:"token"`
	}
	if !comum.Decode(w, r, &body) {
		return
	}
	if !s.byResetCheck.Allow(comum.ClientIP(r)) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	switch err := s.Identity.CheckReset(r.Context(), body.Token); {
	case errors.Is(err, identity.ErrResetToken):
		invalidResetLink(w, r)
	case err != nil:
		s.Fail(w, r, err)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func invalidResetLink(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusBadRequest, "INVALID_RESET_LINK", "Este link não é mais válido. Solicite um novo.")
}

func (s *server) resetPassword(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Token    string `json:"token"`
		Password string `json:"password"`
	}
	if !comum.Decode(w, r, &body) {
		return
	}
	if !s.byReset.Allow(comum.ClientIP(r)) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	err := s.Identity.FinishReset(r.Context(), body.Token, body.Password)
	switch {
	case errors.Is(err, identity.ErrWeakPassword):
		s.FieldProblem(w, r, "password", identity.ErrWeakPassword.Error())
	case errors.Is(err, identity.ErrResetToken):
		invalidResetLink(w, r)
	case err != nil:
		s.Fail(w, r, err)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}
