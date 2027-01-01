// "Trocar meu número" (decision 0060). It asks for a session opened with the password, the password again and a
// proof of the new number: a message sent to the platform or, without its connection, a code sent to that number.
package usuario

import (
	"context"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/phone"
	"criedoseujeito/api/internal/phoneproof"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/verify"
	"criedoseujeito/api/internal/whatsapp"
)

// passwordSession is the account session that may move the number: one opened with the password.
func (s *server) passwordSession(w http.ResponseWriter, r *http.Request) (account.Account, string, bool) {
	a, token, ok := s.accountOf(w, r)
	if ok {
		ok = s.On(w, r, containment.NumberChange)
	}
	if ok && !a.LoggedIn() {
		needPassword(w, r)
		ok = false
	}
	if ok && !a.EmailVerified {
		needConfirmedEmail(w, r)
		ok = false
	}
	return a, token, ok
}

// byShop says the proof was a code that a shop's WhatsApp sent: whoever holds that phone reads it, and anyone may
// open a shop, so it does not show enough to take what another person has (decision 0060).
func (s *server) byShop(p phoneproof.Proven) bool { return p.Typed && s.Phone == nil }

// connectedShop is a shop of the account whose WhatsApp can send, when the platform has no channel of its own.
func (s *server) connectedShop(ctx context.Context, a account.Account) (string, error) {
	shops, err := s.Accounts.Shops(ctx, a)
	if err != nil {
		return "", err
	}
	for _, shop := range shops {
		if !shop.Available {
			continue
		}
		tenantID, _, err := s.Accounts.ShopLink(ctx, a.ID, shop.Slug)
		if err != nil {
			return "", err
		}
		if s.WhatsApp.Status(ctx, tenantID).State == whatsapp.StateConnected {
			return tenantID, nil
		}
	}
	return "", nil
}

// accountNumber says how the new number can be proved and, once it is, what it would join.
func (s *server) accountNumber(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.passwordSession(w, r)
	if !ok {
		return
	}
	type proven struct {
		Phone string          `json:"phone"`
		Join  *account.Joined `json:"join"`
		Same  bool            `json:"same,omitempty"`
	}
	var out struct {
		Available string  `json:"available"`
		Proven    *proven `json:"proven"`
	}
	if s.PlatformNumber(r.Context()) != "" {
		out.Available = "whatsapp"
	} else if s.Phone != nil {
		out.Available = "code"
	} else if shop, err := s.connectedShop(r.Context(), a); err != nil {
		s.Fail(w, r, err)
		return
	} else if shop != "" {
		out.Available = "code"
	}
	p, err := s.Proof.Peek(r.Context(), phoneproof.Number, token, a.ID)
	if err != nil && !errors.Is(err, phoneproof.ErrNone) {
		s.Fail(w, r, err)
		return
	}
	if err == nil {
		out.Proven = &proven{Phone: "•••• " + p.Phone[max(0, len(p.Phone)-4):]}
		join, err := s.Accounts.NumberPlan(r.Context(), a, p.Phone)
		switch {
		case errors.Is(err, account.ErrSameNumber):
			out.Proven.Same = true
		case errors.Is(err, account.ErrNumberBusy), err == nil && s.byShop(p) && join.Holds():
			numberBusy(w, r)
			return
		case err != nil:
			s.Fail(w, r, err)
			return
		case join.Needed():
			out.Proven.Join = &join
		}
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// newNumber reads the number typed, for the code path.
func (s *server) newNumber(w http.ResponseWriter, r *http.Request, a account.Account, typed string) (string, bool) {
	number, err := tenant.NormalizeWhatsapp(typed)
	if err != nil || number == "" {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Informe o número com DDD")
		return "", false
	}
	if slices.Contains(phone.Variants(a.Phone), number) {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "SAME_NUMBER", "Este já é o número da conta.")
		return "", false
	}
	return number, true
}

// The code path is only for when nobody can write to the platform.
func (s *server) codePath(w http.ResponseWriter, r *http.Request) bool {
	if s.PlatformNumber(r.Context()) != "" {
		comum.Problem(w, r, http.StatusConflict, "USE_WHATSAPP", "Confirme enviando o código pelo WhatsApp.")
		return false
	}
	return true
}

func (s *server) accountNumberCode(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.passwordSession(w, r)
	if !ok || !s.codePath(w, r) {
		return
	}
	var in struct{ Phone string }
	if !comum.Decode(w, r, &in) {
		return
	}
	number, ok := s.newNumber(w, r, a, in.Phone)
	if !ok {
		return
	}
	var shop string
	if s.Phone == nil {
		var err error
		if shop, err = s.connectedShop(r.Context(), a); err != nil {
			s.Fail(w, r, err)
			return
		}
		if shop == "" {
			comum.Problem(w, r, http.StatusServiceUnavailable, "PROOF_UNAVAILABLE", "Não há como enviar o código agora. A troca de número está indisponível.")
			return
		}
	}
	// A limit for who asks and one for who would receive.
	if !s.byCode.Allow(a.ID) || !s.byCode.Allow("number|"+number) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde um pouco e tente de novo.")
		return
	}
	err := pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) error {
		code, err := s.Vault.Issue(r.Context(), tx, verify.NewNumber, a.ID, number)
		if err != nil {
			return err
		}
		ctx, cancel := context.WithTimeout(r.Context(), 20*time.Second)
		defer cancel()
		if s.Phone != nil {
			return s.Phone.SendCode(ctx, number, code) // not sent, not kept
		}
		return s.WhatsApp.Send(ctx, shop, number, "Seu código para trocar o número da sua conta é "+code+
			". Vale por "+strconv.Itoa(verify.CodeMinutes)+" minutos. Se não foi você, ignore e não passe o código a ninguém.")
	})
	switch {
	case errors.Is(err, verify.ErrTooSoon):
		comum.Problem(w, r, http.StatusTooManyRequests, "CODE_TOO_SOON", "Um código acabou de ser enviado. Aguarde um minuto.")
	case err != nil:
		s.Log.Warn("number code not sent", "requestId", comum.Info(r).ID, "error", strings.ReplaceAll(err.Error(), strings.TrimPrefix(number, "+"), "…"))
		comum.Problem(w, r, http.StatusBadGateway, "CODE_NOT_SENT", "Não conseguimos enviar o código. Tente de novo.")
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) accountNumberVerify(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.passwordSession(w, r)
	if !ok || !s.codePath(w, r) {
		return
	}
	var in struct{ Phone, Code string }
	if !comum.Decode(w, r, &in) {
		return
	}
	number, ok := s.newNumber(w, r, a, in.Phone)
	if !ok {
		return
	}
	var right bool
	err := pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		right, err = s.Vault.Check(r.Context(), tx, verify.NewNumber, a.ID, number, strings.TrimSpace(in.Code))
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if !right {
		comum.Problem(w, r, http.StatusForbidden, "CODE_REQUIRED", "O código não confere ou venceu.")
		return
	}
	if err := s.Proof.Proved(r.Context(), phoneproof.Number, token, a.ID, number); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// accountNumberChange moves the account to the number proved in this session.
func (s *server) accountNumberChange(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.passwordSession(w, r)
	if !ok {
		return
	}
	var in struct {
		CurrentPassword string
		Merge           bool
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	// A wrong password is guessed at like a login: it is limited.
	if !s.ByLogin.Allow("account-change|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	var stored string
	if err := s.Pool.QueryRow(r.Context(), `SELECT password_hash FROM customer_account WHERE id = $1`, a.ID).Scan(&stored); err != nil {
		s.Fail(w, r, err)
		return
	}
	right, err := identity.CheckPassword(stored, a.ID, in.CurrentPassword)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if !right {
		comum.Problem(w, r, http.StatusForbidden, "CURRENT_PASSWORD", "A senha atual não confere")
		return
	}
	s.ByLogin.Reset("account-change|" + a.ID)
	platform := s.PlatformNumber(r.Context())
	// Who is told by e-mail, read before the move: the account that is joined stops existing with it.
	var emails []string
	err = s.Accounts.MoveNumber(r.Context(), a, token, in.Merge, func(tx pgx.Tx) (string, bool, error) {
		p, err := s.Proof.Take(r.Context(), tx, phoneproof.Number, token, a.ID)
		// A proof by a message does not serve once that proof is switched off.
		if err == nil && !p.Typed && platform == "" && !containment.On(r.Context(), tx, containment.PlatformProof) {
			err = phoneproof.ErrNone
		}
		if err == nil && p.Phone == platform {
			err = account.ErrNumberBusy
		}
		if err != nil {
			return "", false, err
		}
		rows, err := tx.Query(r.Context(), `SELECT email::text FROM customer_account WHERE email IS NOT NULL AND (id = $1 OR phone = ANY($2))`,
			a.ID, phone.Variants(p.Phone))
		if err != nil {
			return "", false, err
		}
		emails, err = pgx.CollectRows(rows, pgx.RowTo[string])
		return p.Phone, s.byShop(p), err
	})
	switch {
	case errors.Is(err, phoneproof.ErrNone):
		comum.Problem(w, r, http.StatusForbidden, "CODE_REQUIRED", "Confirme o número novo. A confirmação ainda não chegou ou venceu.")
	case errors.Is(err, account.ErrNeedMerge):
		comum.Problem(w, r, http.StatusConflict, "MERGE_CONFIRMATION", "O número novo já tem dados. Confira o que será juntado e confirme.")
	case errors.Is(err, account.ErrSameNumber):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "SAME_NUMBER", "Este já é o número da conta.")
	case errors.Is(err, account.ErrNumberBusy):
		numberBusy(w, r)
	case err != nil:
		s.Fail(w, r, err)
	default:
		// The shop session of this browser ended with its link.
		clearShopCookie(w)
		s.Record(r, a.ID, "number.changed", true)
		s.notice(r, emails)
		w.WriteHeader(http.StatusNoContent)
	}
}

// notice tells by e-mail, best effort, that a number changed. It carries no number and no link that does anything.
func (s *server) notice(r *http.Request, emails []string) {
	if s.Mail == nil {
		return
	}
	for _, email := range emails {
		ctx, cancel := context.WithTimeout(r.Context(), 15*time.Second)
		if err := s.Mail.Send(ctx, email, "O número da sua conta foi trocado",
			"O número de WhatsApp de uma conta ligada a este e-mail foi trocado. Se não foi você, fale com o suporte."); err != nil {
			s.Log.Warn("number change notice not sent", "requestId", comum.Info(r).ID)
		}
		cancel()
	}
}

func numberBusy(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusConflict, "NUMBER_UNAVAILABLE", "Este número não pode ser usado na sua conta.")
}
