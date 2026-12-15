package httpapi

import (
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
)

// accountCookie holds the session of the customer's own account. Like the
// shop's, it is HttpOnly and never readable by the page.
const accountCookie = "__Host-mc_account"

func setAccountCookie(w http.ResponseWriter, token string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: accountCookie, Value: token, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
}

func accountToken(r *http.Request) string {
	c, err := r.Cookie(accountCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

// accountOf is who is making the request. It answers 401 itself when nobody is.
func (s *server) accountOf(w http.ResponseWriter, r *http.Request) (account.Account, string, bool) {
	token := accountToken(r)
	a, err := s.accounts.Authenticate(r.Context(), token)
	if errors.Is(err, account.ErrNoSession) {
		problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Entre na sua conta")
		return a, "", false
	}
	if err != nil {
		s.fail(w, r, err)
		return a, "", false
	}
	return a, token, true
}

// startAccountSession gives the browser the session of the account behind a
// link the system sent. A person already inside the same account keeps theirs.
func (s *server) startAccountSession(w http.ResponseWriter, r *http.Request, accountID string) {
	if accountID == "" {
		return
	}
	if have, err := s.accounts.Authenticate(r.Context(), accountToken(r)); err == nil && have.ID == accountID {
		return
	}
	token, err := s.accounts.OpenSession(r.Context(), accountID, account.ViaLink)
	if err != nil {
		s.log.Error("open the account session", "error", err)
		return // the shop still opens; only the account page asks for the link again
	}
	setAccountCookie(w, token, int(account.LinkSessionTTL/time.Second))
}

func (s *server) accountLogin(w http.ResponseWriter, r *http.Request) {
	var in struct{ Email, Password string }
	if !decode(w, r, &in) {
		return
	}
	ip := clientIP(r)
	key := "account|" + ip + "|" + strings.ToLower(strings.TrimSpace(in.Email))
	if !s.byIP.Allow(ip) || !s.byLogin.Allow(key) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	token, a, err := s.accounts.Login(r.Context(), in.Email, in.Password)
	if errors.Is(err, account.ErrCredentials) {
		problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "E-mail ou senha incorretos")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	s.byLogin.Reset(key)
	setAccountCookie(w, token, int(account.PasswordSessionTTL/time.Second))
	writeJSON(w, http.StatusOK, a)
}

func (s *server) accountLogout(w http.ResponseWriter, r *http.Request) {
	if err := s.accounts.Logout(r.Context(), accountToken(r)); err != nil {
		s.fail(w, r, err)
		return
	}
	setAccountCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountMe(w http.ResponseWriter, r *http.Request) {
	if a, _, ok := s.accountOf(w, r); ok {
		writeJSON(w, http.StatusOK, a)
	}
}

func (s *server) accountProfile(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ Name string }
	if !decode(w, r, &in) {
		return
	}
	if err := s.accounts.SetName(r.Context(), a.ID, in.Name); errors.Is(err, account.ErrName) {
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Escreva um nome de até 80 letras")
		return
	} else if err != nil {
		s.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountCredentials(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ Email, Password, CurrentPassword string }
	if !decode(w, r, &in) {
		return
	}
	// A wrong current password is guessed at like a login: it is limited.
	if !s.byLogin.Allow("account-change|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	if n := len(in.Password); n < identity.MinPasswordLen || n > identity.MaxPasswordLen {
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "A senha precisa de 6 a 200 caracteres")
		return
	}
	err := s.accounts.SetCredentials(r.Context(), a, token, in.Email, in.Password, in.CurrentPassword)
	switch {
	case errors.Is(err, account.ErrBadEmail):
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Confira o e-mail")
	case errors.Is(err, account.ErrNeedCurrent):
		problem(w, r, http.StatusForbidden, "CURRENT_PASSWORD", "A senha atual não confere")
	case errors.Is(err, account.ErrEmailTaken):
		problem(w, r, http.StatusConflict, "EMAIL_TAKEN", "Não foi possível usar este e-mail. Tente outro.")
	case err != nil:
		s.fail(w, r, err)
	default:
		s.byLogin.Reset("account-change|" + a.ID)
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
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas fotos enviadas. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	// What is kept is never the file that came: it is cropped and written again.
	jpeg, err := photos.Avatar(data)
	if err != nil {
		problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
		return
	}
	if err := s.accounts.SetAvatar(r.Context(), a.ID, jpeg); err != nil {
		s.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountPhotoShow(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	data, err := s.accounts.Avatar(r.Context(), a.ID)
	if err != nil {
		s.fail(w, r, err)
		return
	}
	if len(data) == 0 {
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Sem foto")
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
	if err := s.accounts.SetAvatar(r.Context(), a.ID, nil); err != nil {
		s.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) accountShops(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	shops, err := s.accounts.Shops(r.Context(), a.ID)
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"shops": shops})
}

// accountOpenShop enters a shop where the person has a link. Which shop it is
// comes from the account's own list; the address only picks one of them.
func (s *server) accountOpenShop(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	tenantID, linkID, err := s.accounts.ShopLink(r.Context(), a.ID, r.PathValue("slug"))
	if errors.Is(err, account.ErrNoShop) {
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Você ainda não pediu nesta loja. Peça o link pelo WhatsApp dela.")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	session, _, err := s.links.OpenForAccount(r.Context(), tenantID, linkID)
	if errors.Is(err, attendance.ErrUnavailable) {
		problem(w, r, http.StatusNotFound, "LINK_UNAVAILABLE", "A loja encerrou o seu acesso. Fale com ela pelo WhatsApp.")
		return
	}
	if err != nil {
		s.fail(w, r, err)
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name: customerCookie, Value: session, Path: "/", MaxAge: int(attendance.SessionTTL / time.Second),
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
	writeJSON(w, http.StatusOK, map[string]string{"url": "/" + r.PathValue("slug") + "/a"})
}

func (s *server) accountDelete(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ CurrentPassword string }
	if !decode(w, r, &in) {
		return
	}
	if !s.byLogin.Allow("account-change|" + a.ID) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	if err := s.accounts.Delete(r.Context(), a, in.CurrentPassword); errors.Is(err, account.ErrNeedCurrent) {
		problem(w, r, http.StatusForbidden, "CURRENT_PASSWORD", "A senha atual não confere")
		return
	} else if err != nil {
		s.fail(w, r, err)
		return
	}
	setAccountCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}
