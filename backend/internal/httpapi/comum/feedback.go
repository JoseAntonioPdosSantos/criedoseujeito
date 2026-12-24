package comum

import (
	"context"
	"encoding/hex"
	"errors"
	"net/http"
	"net/mail"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/verify"
)

// Contact is where a code of confirmation may go: by a channel of the platform, never by the shop's.
type Contact struct {
	Value    string
	Evidence string // reputation.ByEmail or reputation.ByPhone
}

// Channels says which confirmations can be sent.
func (s *Server) Channels() []string {
	out := []string{}
	if s.Mail != nil {
		out = append(out, "email")
	}
	if s.Phone != nil {
		out = append(out, "phone")
	}
	return out
}

// ReadContact takes what was typed as an e-mail or a phone, if that channel can send.
func (s *Server) ReadContact(typed string) (Contact, error) {
	typed = strings.TrimSpace(typed)
	if strings.Contains(typed, "@") {
		typed = strings.ToLower(typed)
		a, err := mail.ParseAddress(typed)
		if err != nil || a.Address != typed || len(typed) > 254 || s.Mail == nil {
			return Contact{}, &reputation.FieldError{Field: "contact", Message: "Informe um e-mail válido."}
		}
		// The same box written another way counts once.
		local, domain, _ := strings.Cut(typed, "@")
		local, _, _ = strings.Cut(local, "+")
		return Contact{local + "@" + domain, reputation.ByEmail}, nil
	}
	number, err := tenant.NormalizeWhatsapp(typed)
	if err != nil || number == "" || s.Phone == nil {
		return Contact{}, &reputation.FieldError{Field: "contact", Message: "Informe um contato válido."}
	}
	return Contact{number, reputation.ByPhone}, nil
}

// Mark is the keyed hash of a contact: what is kept instead of it.
func (s *Server) Mark(c Contact) []byte { return s.Vault.Mark("contact", c.Value) }

// ErrOwnShop: the contact is the shop's own.
var ErrOwnShop = errors.New("comum: the shop's own contact")

// NotTheShops refuses a contact of the shop or of its staff: nobody confirms their own delivery or reviews
// their own shop. tx is of db.WithTenant.
func NotTheShops(ctx context.Context, tx pgx.Tx, c Contact) error {
	var own bool
	err := tx.QueryRow(ctx, `SELECT EXISTS (
		SELECT 1 FROM membership m JOIN app_user u ON u.id = m.user_id
		  LEFT JOIN account_identity i ON i.user_id = u.id
		  WHERE m.tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid AND (lower(u.email::text) = $1 OR i.phone = $1)
		UNION ALL SELECT 1 FROM store_profile WHERE contact_email = $1 OR contact_phone = $1 OR whatsapp_e164 = $1)`, c.Value).Scan(&own)
	if err == nil && own {
		err = ErrOwnShop
	}
	return err
}

// SendCode issues a code for a purpose and subject and sends it. Nothing is kept when it cannot be sent.
func (s *Server) SendCode(ctx context.Context, tx pgx.Tx, purpose, subject string, c Contact, about string) error {
	code, err := s.Vault.Issue(ctx, tx, purpose, subject, c.Value)
	if err != nil {
		return err
	}
	if c.Evidence == reputation.ByPhone {
		return s.Phone.SendCode(ctx, c.Value, code)
	}
	return s.Mail.Send(ctx, c.Value, "Seu código de confirmação",
		"Seu código para "+about+" é "+code+".\n\nEle vale por 10 minutos. Se não foi você que pediu, ignore esta mensagem. Nunca passe este código para a loja.")
}

// Subject names a challenge without keeping the contact.
func (s *Server) Subject(tenantID string, c Contact) string {
	return tenantID + ":" + hex.EncodeToString(s.Mark(c))[:40]
}

// Feedback answers the errors of the reputation rules; it returns false for one it does not know.
func (s *Server) Feedback(w http.ResponseWriter, r *http.Request, err error) {
	var field *reputation.FieldError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
	case errors.Is(err, reputation.ErrNotFound):
		Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, reputation.ErrNotYet):
		Problem(w, r, http.StatusConflict, "NOT_YET", "Ainda não é possível para este pedido.")
	case errors.Is(err, reputation.ErrAnswered):
		Problem(w, r, http.StatusConflict, "ALREADY_ANSWERED", "Sua resposta já foi registrada.")
	case errors.Is(err, reputation.ErrTooMany):
		Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Você já tem denúncias em análise sobre esta loja.")
	case errors.Is(err, verify.ErrTooSoon):
		Problem(w, r, http.StatusTooManyRequests, "CODE_TOO_SOON", "Um código acabou de ser enviado. Aguarde um minuto.")
	case errors.Is(err, verify.ErrWrongCode):
		s.FieldProblem(w, r, "code", "O código não confere ou venceu.")
	case errors.Is(err, ErrOwnShop):
		s.FieldProblem(w, r, "contact", "Este contato é da própria loja. Use o seu.")
	default:
		s.Fail(w, r, err)
	}
}
