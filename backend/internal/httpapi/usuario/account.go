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
	// The shop this browser already had open, of this same person: until the e-mail is confirmed, the session is
	// shown only what is of it.
	if c, err := s.Links.Session(r.Context(), comum.CustomerToken(r)); err == nil && c.AccountID == a.ID {
		if err := s.Accounts.Narrow(r.Context(), token, c.TenantID); err != nil {
			s.Fail(w, r, err)
			return
		}
		a.OpenedBy = c.TenantID
	}
	// An account from before, or whose link was lost, confirms now.
	if !a.EmailVerified {
		s.sendConfirmation(r, a.ID, true)
	}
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

// meShop is the shop a session of a link came from, to go back to.
type meShop struct {
	Slug string `json:"slug"`
	Name string `json:"name"`
}

type meOut struct {
	account.Account
	// Space: what is of every shop is not switched off.
	Space bool `json:"space"`
	Gifts bool `json:"gifts,omitempty"`
	// Direct: the platform can be written to, to prove a new number.
	Direct bool `json:"direct,omitempty"`
	// Fresh: an empty account just made by a link, whose person may already have one under another number.
	Fresh bool    `json:"fresh,omitempty"`
	Shop  *meShop `json:"shop,omitempty"`
}

func (s *server) accountMe(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	fresh, err := s.freshAccount(r.Context(), a)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	out := meOut{Account: a, Space: containment.On(r.Context(), s.Pool, containment.Space), Fresh: fresh}
	if a.LoggedIn() {
		out.Gifts, out.Direct = s.choosingOn(r), s.PlatformNumber(r.Context()) != ""
	} else {
		// A link or code of a shop is told only what the sign-in page needs: nothing saved in the account.
		out.Account = account.Account{PhoneHint: a.PhoneHint, HasPassword: a.HasPassword, Via: a.Via, Since: a.Since}
		shops, err := s.Accounts.Shops(r.Context(), a)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if len(shops) > 0 {
			out.Shop = &meShop{shops[0].Slug, shops[0].Name}
		}
	}
	comum.WriteJSON(w, http.StatusOK, out)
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
	a, _, ok := s.loggedIn(w, r)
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

// accountCredentials makes the account, for who holds a session of a shop while it has no password, or changes
// the e-mail and password, for who is logged in and types the current one.
func (s *server) accountCredentials(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ Email, Password, CurrentPassword, Code, CodeShop string }
	if !comum.Decode(w, r, &in) {
		return
	}
	// A link or code never changes the e-mail or password of an account that has them.
	if !a.LoggedIn() && a.HasPassword {
		needLogin(w, r)
		return
	}
	// A wrong current password or code is guessed at like a login: it is limited.
	if !s.ByLogin.Allow("account-change|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	if identity.CheckStrength(in.Password) != nil {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", identity.ErrWeakPassword.Error())
		return
	}
	var created string
	var err error
	if a.LoggedIn() {
		err = s.Accounts.SetCredentials(r.Context(), a, token, in.Email, in.Password, in.CurrentPassword)
	} else {
		created, err = s.Accounts.Create(r.Context(), a, in.Email, in.Password, s.shopCode(r, a, in.Code, in.CodeShop))
	}
	switch {
	case errors.Is(err, account.ErrNeedCode):
		needCode(w, r)
	case errors.Is(err, account.ErrNeedLogin):
		needLogin(w, r)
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
		if created != "" {
			comum.SetAccountCookie(w, created, int(account.PasswordSessionTTL/time.Second))
		}
		// Sent only when the address is new: an address already confirmed is not asked again.
		s.sendConfirmation(r, a.ID, false)
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) accountPhoto(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.loggedIn(w, r)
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
	a, _, ok := s.loggedIn(w, r)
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
	a, _, ok := s.loggedIn(w, r)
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
	a, _, ok := s.loggedIn(w, r)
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
	a, _, ok := s.loggedIn(w, r)
	if !ok {
		return
	}
	tenantID, linkID, err := s.Accounts.ShopLink(r.Context(), a.ID, r.PathValue("slug"))
	// Until the e-mail is confirmed, only the shop this browser came from, with one answer for every other
	// address: it does not say whether the person has anything there.
	if (err == nil || errors.Is(err, account.ErrNoShop)) && !a.AllShops && (err != nil || !a.Sees(tenantID)) {
		// A confirmed session misses a shop only while seeing every shop is switched off, which On answers.
		if !a.EmailVerified {
			needConfirmedEmail(w, r)
		} else {
			s.On(w, r, containment.Space)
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
	a, _, ok := s.loggedIn(w, r)
	if !ok {
		return
	}
	var in struct{ CurrentPassword string }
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
	if err := s.Accounts.Delete(r.Context(), a, in.CurrentPassword); errors.Is(err, account.ErrUnconfirmed) {
		needConfirmedEmail(w, r)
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
