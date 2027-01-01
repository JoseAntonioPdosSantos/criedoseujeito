package usuario

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/phonecode"
	"criedoseujeito/api/internal/whatsapp"
)

// A code of the account is kept apart from the one that lets a visitor order: one does not pass for the other.
func codePurpose(tenantID string) string { return tenantID + "|account" }

func needCode(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusForbidden, "CODE_REQUIRED", "Confirme com o código enviado ao seu WhatsApp. Confira os números ou peça outro.")
}

// proof gathers what the request brings to show it comes from the owner of the account.
func (s *server) proof(r *http.Request, a account.Account, current, code, shop string) account.Proof {
	return account.Proof{Current: current, Code: func() (bool, error) {
		if code == "" {
			return false, nil
		}
		// The shop whose WhatsApp sent the code is one of the account's own.
		tenantID, _, err := s.Accounts.ShopLink(r.Context(), a.ID, shop)
		if errors.Is(err, account.ErrNoShop) {
			return false, nil
		}
		if err != nil {
			return false, err
		}
		var result phonecode.Result
		err = db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) (err error) {
			result, err = phonecode.Check(r.Context(), tx, codePurpose(tenantID), a.Phone, code)
			return err
		})
		return result == phonecode.OK, err
	}}
}

// accountConfirm takes the code sent by the shop whose link opened the session, and lets it see the other shops.
// The shop comes from the session, never from the request.
func (s *server) accountConfirm(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok || !s.On(w, r, containment.Space) {
		return
	}
	var in struct{ Code string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if a.AllShops {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if !s.ByLogin.Allow("account-confirm|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	code := strings.TrimSpace(in.Code)
	if a.OpenedBy == "" || code == "" {
		needCode(w, r)
		return
	}
	var result phonecode.Result
	err := db.WithTenant(r.Context(), s.Pool, a.OpenedBy, func(tx pgx.Tx) (err error) {
		result, err = phonecode.Check(r.Context(), tx, codePurpose(a.OpenedBy), a.Phone, code)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.Record(r, a.ID, "confirm.shop-code", result == phonecode.OK)
	if result != phonecode.OK {
		needCode(w, r)
		return
	}
	if err := s.Accounts.Confirm(r.Context(), token); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// accountCode sends a code to the phone of the account, from the WhatsApp of one of its shops.
func (s *server) accountCode(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok || !s.On(w, r, containment.Space) {
		return
	}
	// Before the code, this is only the shop whose link opened the session: without it there is no code, and
	// nothing more is shown.
	shops, err := s.Accounts.Shops(r.Context(), a)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	for _, shop := range shops {
		if !shop.Available {
			continue
		}
		tenantID, _, err := s.Accounts.ShopLink(r.Context(), a.ID, shop.Slug)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if s.WhatsApp.Status(r.Context(), tenantID).State != whatsapp.StateConnected {
			continue
		}
		if !s.byCode.Allow(a.ID) {
			comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde um pouco e tente de novo.")
			return
		}
		var code string
		err = db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) (err error) {
			code, err = phonecode.Issue(r.Context(), tx, codePurpose(tenantID), a.Phone)
			return err
		})
		if errors.Is(err, phonecode.ErrTooSoon) {
			comum.Problem(w, r, http.StatusTooManyRequests, "CODE_TOO_SOON", "Um código acabou de ser enviado. Aguarde um minuto para pedir outro.")
			return
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		text := "Seu código de confirmação da sua conta é " + code + ". Vale por " + strconv.Itoa(phonecode.TTLMinutes) +
			" minutos. Se não foi você, ignore e não passe o código a ninguém."
		ctx, cancel := context.WithTimeout(r.Context(), 20*time.Second)
		defer cancel()
		if err := s.WhatsApp.Send(ctx, tenantID, a.Phone, text); err != nil {
			_ = db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error { return phonecode.Discard(r.Context(), tx, a.Phone) })
			s.Log.Warn("account code not sent", "requestId", comum.Info(r).ID, "tenantId", tenantID, "error", err)
			comum.Problem(w, r, http.StatusServiceUnavailable, "SHOP_NOT_ONLINE", "Não foi possível enviar o código agora. Tente mais tarde.")
			return
		}
		comum.WriteJSON(w, http.StatusOK, map[string]string{"shop": shop.Slug, "name": shop.Name})
		return
	}
	comum.Problem(w, r, http.StatusServiceUnavailable, "SHOP_NOT_ONLINE", "Nenhuma das suas lojas está enviando mensagens agora. Tente mais tarde.")
}
