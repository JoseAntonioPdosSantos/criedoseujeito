// Entering from the shop's page by sending a code to the platform (decision 0060): the number comes from who sent
// the message, so the visitor types none, and the session it opens is a confirmed one.
package loja

import (
	"crypto/rand"
	"errors"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/phoneproof"
)

// proofCookie ties the code to the browser that showed it.
const proofCookie = "__Host-mc_proof"

func proofSecret(r *http.Request) string {
	c, err := r.Cookie(proofCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func (s *server) storefrontProofNew(w http.ResponseWriter, r *http.Request) {
	var in struct{}
	if !comum.Decode(w, r, &in) {
		return
	}
	tenantID, found := s.storefrontTenant(w, r)
	if !found {
		return
	}
	if !s.byProofIP.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde um pouco e tente de novo.")
		return
	}
	err := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error {
		_, err := catalog.Published(r.Context(), tx)
		return err
	})
	if errors.Is(err, catalog.ErrNotPublished) {
		comum.Problem(w, r, http.StatusServiceUnavailable, "SHOP_NOT_ONLINE", "Esta loja ainda está preparando o cardápio.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	secret := proofSecret(r)
	if len(secret) < 20 {
		secret = rand.Text()
	}
	http.SetCookie(w, &http.Cookie{Name: proofCookie, Value: secret, Path: "/", MaxAge: int(phoneproof.TTL.Seconds()),
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode})
	s.NewProof(w, r, phoneproof.Request{Purpose: phoneproof.Entry, Binding: secret, TenantID: tenantID})
}

func (s *server) storefrontProofState(w http.ResponseWriter, r *http.Request) {
	if _, found := s.storefrontTenant(w, r); !found {
		return
	}
	state := phoneproof.StateNone
	if secret := proofSecret(r); secret != "" {
		var err error
		if state, err = s.Proof.State(r.Context(), phoneproof.Entry, secret); err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"state": state})
}

// storefrontProofSession trades the confirmed proof for the session in the shop, as a right code does, and for a
// confirmed session of the account.
func (s *server) storefrontProofSession(w http.ResponseWriter, r *http.Request) {
	var in struct{ Name string }
	if !comum.Decode(w, r, &in) {
		return
	}
	tenantID, found := s.storefrontTenant(w, r)
	if !found || !s.On(w, r, containment.PlatformProof) {
		return
	}
	secret := proofSecret(r)
	var link string
	err := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error {
		proven, err := s.Proof.Take(r.Context(), tx, phoneproof.Entry, secret, "")
		if err != nil {
			return err
		}
		// A code made on another shop's page does not open this one; the proof is kept.
		if proven.TenantID != tenantID {
			return phoneproof.ErrNone
		}
		link, err = s.Links.Ensure(r.Context(), tx, tenantID, proven.Phone, clip(strings.TrimSpace(in.Name), 80), true)
		return err
	})
	if errors.Is(err, phoneproof.ErrNone) {
		comum.Problem(w, r, http.StatusForbidden, "CODE_REQUIRED", "A confirmação ainda não chegou ou venceu. Gere outro código.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	_, token, _ := strings.Cut(link, "#")
	session, customer, err := s.Links.Open(r.Context(), token)
	if err != nil {
		s.LinkError(w, r, err)
		return
	}
	http.SetCookie(w, &http.Cookie{Name: proofCookie, Path: "/", MaxAge: -1, HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode})
	s.StartProvenSession(w, r, session, customer)
	comum.WriteJSON(w, http.StatusOK, map[string]string{"url": "/" + r.PathValue("slug") + "/a"})
}
