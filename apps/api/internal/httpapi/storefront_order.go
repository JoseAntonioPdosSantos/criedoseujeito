package httpapi

import (
	"criedoseujeito/api/internal/chat"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/phonecode"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/whatsapp"
)

// Ordering from the public shop (decision 0022). The visitor gives a phone, the
// shop's WhatsApp sends a code to it, and the code is the proof the link from
// the bot would have been: with it the visitor gets the same verified link,
// session and account as someone who asked the bot. Browsing needs none of it.

// codeTarget is the shop and phone a code request or answer is about.
type codeTarget struct {
	tenantID, slug, shopName, phone, name string
}

func (s *server) codeRequest(w http.ResponseWriter, r *http.Request, limit *int) (in struct {
	Phone string `json:"phone"`
	Name  string `json:"name"`
	Code  string `json:"code"`
}, t codeTarget, ok bool) {
	if !decode(w, r, &in) {
		return
	}
	number, err := tenant.NormalizeWhatsapp(in.Phone)
	if err != nil || number == "" {
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Informe o seu WhatsApp com DDD, por exemplo (81) 91234-5678.")
		return
	}
	id, found := s.storefrontTenant(w, r)
	if !found {
		return
	}
	t = codeTarget{tenantID: id, slug: r.PathValue("slug"), phone: number, name: clip(strings.TrimSpace(in.Name), 80)}
	return in, t, true
}

func clip(s string, n int) string {
	if r := []rune(s); len(r) > n {
		return string(r[:n])
	}
	return s
}

func tooMany(w http.ResponseWriter, r *http.Request, text string) {
	w.Header().Set("Retry-After", "900")
	problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", text)
}

// storefrontCode sends a code to the visitor's phone, from the shop's WhatsApp.
func (s *server) storefrontCode(w http.ResponseWriter, r *http.Request) {
	_, t, ok := s.codeRequest(w, r, nil)
	if !ok {
		return
	}
	// A code costs the shop a WhatsApp message to a stranger: it is limited by
	// address, by phone and by shop. The phone and the shop are counted only when
	// a message really goes, so a refused request does not use up the hour.
	if !s.byCodeIP.Allow(clientIP(r)) {
		tooMany(w, r, "Muitos códigos pedidos. Aguarde um pouco e tente de novo.")
		return
	}
	if s.whatsapp.Status(t.tenantID).State != whatsapp.StateConnected {
		problem(w, r, http.StatusServiceUnavailable, "SHOP_NOT_ONLINE", "A loja não está enviando códigos agora. Chame a loja no WhatsApp para fazer o pedido.")
		return
	}
	var code string
	var messages chat.Messages
	err := db.WithTenant(r.Context(), s.pool, t.tenantID, func(tx pgx.Tx) error {
		if _, err := catalog.Published(r.Context(), tx); err != nil {
			return err
		}
		cfg, err := tenant.Get(r.Context(), tx)
		if err != nil {
			return err
		}
		t.shopName = cfg.DisplayName
		if _, menu, err := chat.Config(r.Context(), tx); err != nil {
			return err
		} else {
			messages = menu.Messages
		}
		code, err = phonecode.Issue(r.Context(), tx, t.tenantID, t.phone)
		return err
	})
	switch {
	case errors.Is(err, phonecode.ErrTooSoon):
		problem(w, r, http.StatusTooManyRequests, "CODE_TOO_SOON", "Um código acabou de ser enviado. Aguarde um minuto para pedir outro.")
		return
	case errors.Is(err, catalog.ErrNotPublished):
		problem(w, r, http.StatusServiceUnavailable, "SHOP_NOT_ONLINE", "Esta loja ainda está preparando o cardápio.")
		return
	case err != nil:
		s.fail(w, r, err)
		return
	}
	if !s.byCodePhone.Allow(t.tenantID+"|"+t.phone) || !s.byCodeShop.Allow(t.tenantID) {
		_ = db.WithTenant(r.Context(), s.pool, t.tenantID, func(tx pgx.Tx) error { return phonecode.Discard(r.Context(), tx, t.phone) })
		tooMany(w, r, "Muitos códigos pedidos para este número. Aguarde um pouco e tente de novo.")
		return
	}
	text := messages.OrderCodeText(t.shopName, code, phonecode.TTLMinutes)
	ctx, cancel := contextWithTimeout(r, 20*time.Second)
	defer cancel()
	if err := s.whatsapp.Send(ctx, t.tenantID, t.phone, text); err != nil {
		_ = db.WithTenant(r.Context(), s.pool, t.tenantID, func(tx pgx.Tx) error { return phonecode.Discard(r.Context(), tx, t.phone) })
		if errors.Is(err, whatsapp.ErrNotConnected) {
			problem(w, r, http.StatusServiceUnavailable, "SHOP_NOT_ONLINE", "A loja não está enviando códigos agora. Chame a loja no WhatsApp para fazer o pedido.")
			return
		}
		problem(w, r, http.StatusUnprocessableEntity, "NO_WHATSAPP", "Não conseguimos enviar o código para este número. Confira se ele tem WhatsApp.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// storefrontSession trades the right code for a session in the shop, as the
// bot's link would, and for the customer's account.
func (s *server) storefrontSession(w http.ResponseWriter, r *http.Request) {
	in, t, ok := s.codeRequest(w, r, nil)
	if !ok {
		return
	}
	if !s.byLink.Allow(clientIP(r)) {
		tooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	in.Code = strings.TrimSpace(in.Code)
	var result phonecode.Result
	var link string
	err := db.WithTenant(r.Context(), s.pool, t.tenantID, func(tx pgx.Tx) (err error) {
		// The tries are counted inside this transaction, so it must commit even
		// when the code is wrong: a wrong code is a result, not an error.
		if result, err = phonecode.Check(r.Context(), tx, t.tenantID, t.phone, in.Code); err != nil || result != phonecode.OK {
			return err
		}
		link, err = s.links.Ensure(r.Context(), tx, t.tenantID, t.phone, t.name, true)
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	switch result {
	case phonecode.Locked:
		problem(w, r, http.StatusTooManyRequests, "CODE_LOCKED", "Muitas tentativas erradas. Peça um novo código.")
		return
	case phonecode.Wrong:
		problem(w, r, http.StatusUnprocessableEntity, "CODE_INVALID", "Código incorreto ou vencido. Confira ou peça um novo.")
		return
	}
	_, token, _ := strings.Cut(link, "#")
	session, customer, err := s.links.Open(r.Context(), token)
	if err != nil {
		s.linkError(w, r, err)
		return
	}
	s.startCustomerSession(w, r, session, customer)
	writeJSON(w, http.StatusOK, map[string]string{"url": "/" + t.slug + "/a"})
}

// startCustomerSession sets the cookies a verified link gives.
func (s *server) startCustomerSession(w http.ResponseWriter, r *http.Request, session string, customer attendance.Customer) {
	http.SetCookie(w, &http.Cookie{
		Name: customerCookie, Value: session, Path: "/", MaxAge: int(attendance.SessionTTL / time.Second),
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
	if customer.Verified && !customer.Preview {
		s.startAccountSession(w, r, customer.AccountID)
	}
}
