// The proof by message in the person's account (decision 0060): to let a session opened by a link see every shop
// and choose the @, and to prove the number an account moves to.
package usuario

import (
	"errors"
	"net/http"
	"slices"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/phone"
	"criedoseujeito/api/internal/phoneproof"
)

// proofPurposes are the ones an account session may ask for, by the name in the request.
var proofPurposes = map[string]string{"confirm": phoneproof.Confirm, "number": phoneproof.Number}

func (s *server) accountProofNew(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	var in struct{ Purpose string }
	if !comum.Decode(w, r, &in) {
		return
	}
	purpose := proofPurposes[in.Purpose]
	if purpose == "" {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Pedido inválido")
		return
	}
	// Moving the account to another number is for who entered with the password: a link can be forwarded.
	if purpose == phoneproof.Number && !s.On(w, r, containment.NumberChange) {
		return
	}
	if purpose == phoneproof.Number && a.Via != account.ViaPassword {
		needPassword(w, r)
		return
	}
	if !s.byProof.Allow(a.ID) || !s.byProofIP.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde um pouco e tente de novo.")
		return
	}
	s.NewProof(w, r, phoneproof.Request{Purpose: purpose, Binding: token, AccountID: a.ID})
}

func (s *server) accountProofState(w http.ResponseWriter, r *http.Request) {
	_, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	purpose := proofPurposes[r.URL.Query().Get("purpose")]
	if purpose == "" {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Pedido inválido")
		return
	}
	state, err := s.Proof.State(r.Context(), purpose, token)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"state": state})
}

// accountProofConfirm uses the confirmed proof of this session, which then sees every shop.
func (s *server) accountProofConfirm(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok || !s.On(w, r, containment.PlatformProof) || !s.On(w, r, containment.Space) {
		return
	}
	proven, err := s.Proof.Take(r.Context(), s.Pool, phoneproof.Confirm, token, a.ID)
	// The number of the account may have changed since the message came.
	if errors.Is(err, phoneproof.ErrNone) || err == nil && !slices.Contains(phone.Variants(a.Phone), proven.Phone) {
		comum.Problem(w, r, http.StatusForbidden, "CODE_REQUIRED", "A confirmação ainda não chegou ou venceu. Gere outro código.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if err := s.Accounts.Confirm(r.Context(), token); err != nil {
		s.Fail(w, r, err)
		return
	}
	s.Record(r, a.ID, "confirm.platform", true)
	w.WriteHeader(http.StatusNoContent)
}

func needPassword(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusForbidden, "PASSWORD_REQUIRED", "Entre com e-mail e senha para trocar o número.")
}
