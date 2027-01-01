package usuario

import (
	"context"
	"errors"
	"io"
	"net/http"
	"slices"
	"strings"
	"time"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
)

// accountOf is who is making the request. It answers 401 itself when nobody is.
func (s *server) accountOf(w http.ResponseWriter, r *http.Request) (account.Account, string, bool) {
	token := comum.AccountToken(r)
	a, err := s.Accounts.Authenticate(r.Context(), token)
	if errors.Is(err, account.ErrNoSession) {
		comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Entre na sua conta")
		return a, "", false
	}
	if err != nil {
		s.Fail(w, r, err)
		return a, "", false
	}
	return a, token, true
}

func (s *server) accountLogin(w http.ResponseWriter, r *http.Request) {
	var in struct{ Email, Password string }
	if !comum.Decode(w, r, &in) {
		return
	}
	ip := comum.ClientIP(r)
	key := "account|" + ip + "|" + strings.ToLower(strings.TrimSpace(in.Email))
	if !s.ByIP.Allow(ip) || !s.ByLogin.Allow(key) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	before := comum.AccountToken(r)
	token, a, err := s.Accounts.Login(r.Context(), in.Email, in.Password)
	if errors.Is(err, account.ErrCredentials) {
		s.Record(r, "", "login.password", false)
		comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "E-mail ou senha incorretos")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.ByLogin.Reset(key)
	s.Record(r, a.ID, "login.password", true)
	// The session this browser had ends: a new one is started, never carried over.
	if err := s.Accounts.Logout(r.Context(), before); err != nil {
		s.Fail(w, r, err)
		return
	}
	ended, err := s.Accounts.EndStrangerShopSession(r.Context(), a.ID, comum.CustomerToken(r))
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if ended {
		clearShopCookie(w)
	}
	comum.SetAccountCookie(w, token, int(account.PasswordSessionTTL/time.Second))
	comum.WriteJSON(w, http.StatusOK, a)
}

// leaveShop ends the shop session of this browser when it is of the account that is leaving.
func (s *server) leaveShop(w http.ResponseWriter, r *http.Request, accountID string) error {
	ended, err := s.Accounts.EndShopSession(r.Context(), accountID, comum.CustomerToken(r))
	if ended {
		clearShopCookie(w)
	}
	return err
}

func clearShopCookie(w http.ResponseWriter) {
	http.SetCookie(w, &http.Cookie{Name: comum.CustomerCookie, Path: "/", MaxAge: -1, HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode})
}

func (s *server) accountLogout(w http.ResponseWriter, r *http.Request) {
	if a, err := s.Accounts.Authenticate(r.Context(), comum.AccountToken(r)); err == nil {
		if err := s.leaveShop(w, r, a.ID); err != nil {
			s.Fail(w, r, err)
			return
		}
	} else if !errors.Is(err, account.ErrNoSession) {
		s.Fail(w, r, err)
		return
	}
	if err := s.Accounts.Logout(r.Context(), comum.AccountToken(r)); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.SetAccountCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountMe(w http.ResponseWriter, r *http.Request) {
	if a, _, ok := s.accountOf(w, r); ok {
		fresh, err := s.freshAccount(r.Context(), a)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		comum.WriteJSON(w, http.StatusOK, struct {
			account.Account
			// Space: what is of every shop is not switched off.
			Space bool `json:"space"`
			Gifts bool `json:"gifts,omitempty"`
			// Direct: the platform can be written to, to prove the phone.
			Direct bool `json:"direct,omitempty"`
			// Fresh: an empty account just made by a link, whose person may already have one under another number.
			Fresh bool `json:"fresh,omitempty"`
		}{a, containment.On(r.Context(), s.Pool, containment.Space), s.choosingOn(r), s.PlatformNumber(r.Context()) != "", fresh})
	}
}

// freshAccount is judged only by what this session may see, so it says nothing of other shops.
func (s *server) freshAccount(ctx context.Context, a account.Account) (bool, error) {
	if a.Via != account.ViaLink || a.HasPassword || a.Handle != "" {
		return false, nil
	}
	shops, err := s.Accounts.Shops(ctx, a)
	if err != nil {
		return false, err
	}
	for _, shop := range shops {
		if shop.Orders > 0 {
			return false, nil
		}
	}
	return true, nil
}

func (s *server) accountProfile(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ Name string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if err := s.Accounts.SetName(r.Context(), a.ID, in.Name); errors.Is(err, account.ErrName) {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Escreva um nome de até 80 letras")
		return
	} else if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountCredentials(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ Email, Password, CurrentPassword, Code, CodeShop string }
	if !comum.Decode(w, r, &in) {
		return
	}
	// A wrong current password is guessed at like a login: it is limited.
	if !s.ByLogin.Allow("account-change|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	if identity.CheckStrength(in.Password) != nil {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", identity.ErrWeakPassword.Error())
		return
	}
	err := s.Accounts.SetCredentials(r.Context(), a, token, in.Email, in.Password, s.proof(r, a, in.CurrentPassword, in.Code, in.CodeShop))
	switch {
	case errors.Is(err, account.ErrNeedCode):
		needCode(w, r)
	case errors.Is(err, account.ErrBadEmail):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Confira o e-mail")
	case errors.Is(err, account.ErrNeedCurrent):
		comum.Problem(w, r, http.StatusForbidden, "CURRENT_PASSWORD", "A senha atual não confere")
	case errors.Is(err, account.ErrEmailTaken):
		comum.Problem(w, r, http.StatusConflict, "EMAIL_TAKEN", "Não foi possível usar este e-mail. Tente outro.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		s.ByLogin.Reset("account-change|" + a.ID)
		s.Record(r, a.ID, "credentials.set", true)
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) accountPhoto(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	if !s.byPhoto.Allow("account|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas fotos enviadas. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		comum.Problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	// What is kept is never the file that came: it is cropped and written again.
	jpeg, err := photos.Avatar(data)
	if err != nil {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
		return
	}
	if err := s.Accounts.SetAvatar(r.Context(), a.ID, jpeg); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountPhotoShow(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	data, err := s.Accounts.Avatar(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if len(data) == 0 {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Sem foto")
		return
	}
	h := w.Header()
	h.Set("Content-Type", "image/jpeg")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Cache-Control", "private, max-age=300")
	_, _ = w.Write(data)
}

func (s *server) accountPhotoRemove(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	if err := s.Accounts.SetAvatar(r.Context(), a.ID, nil); err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountShops(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	shops, err := s.Accounts.Shops(r.Context(), a)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"shops": shops})
}

// accountOpenShop enters a shop where the person has a link. Which shop it is
// comes from the account's own list; the address only picks one of them.
func (s *server) accountOpenShop(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	tenantID, linkID, err := s.Accounts.ShopLink(r.Context(), a.ID, r.PathValue("slug"))
	// Before the code, only the shop whose link opened the session, with one answer for every other address: it
	// does not say whether the person has anything there.
	if (err == nil || errors.Is(err, account.ErrNoShop)) && !a.AllShops && (err != nil || !a.Sees(tenantID)) {
		if s.On(w, r, containment.Space) {
			needCode(w, r)
		}
		return
	}
	if errors.Is(err, account.ErrNoShop) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Você ainda não pediu nesta loja. Peça o link pelo WhatsApp dela.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	session, _, err := s.Links.OpenForAccount(r.Context(), tenantID, linkID)
	if errors.Is(err, attendance.ErrUnavailable) {
		comum.Problem(w, r, http.StatusNotFound, "LINK_UNAVAILABLE", "A loja encerrou o seu acesso. Fale com ela pelo WhatsApp.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: comum.CustomerCookie, Value: session, Path: "/", MaxAge: int(attendance.SessionTTL / time.Second),
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
	comum.WriteJSON(w, http.StatusOK, map[string]string{"url": "/" + r.PathValue("slug") + "/a"})
}

func (s *server) accountDelete(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ CurrentPassword, Code, CodeShop string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.ByLogin.Allow("account-change|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	// Read before the deletion takes the ties away.
	bonds, err := s.Accounts.Bonds(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if err := s.Accounts.Delete(r.Context(), a, s.proof(r, a, in.CurrentPassword, in.Code, in.CodeShop)); errors.Is(err, account.ErrNeedCode) {
		needCode(w, r)
		return
	} else if errors.Is(err, account.ErrNeedCurrent) {
		comum.Problem(w, r, http.StatusForbidden, "CURRENT_PASSWORD", "A senha atual não confere")
		return
	} else if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.Record(r, a.ID, "account.delete", true)
	if c, err := s.Links.Session(r.Context(), comum.CustomerToken(r)); err == nil &&
		slices.ContainsFunc(bonds, func(b account.Bond) bool { return b.LinkID == c.LinkID }) {
		clearShopCookie(w)
	}
	comum.SetAccountCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}
