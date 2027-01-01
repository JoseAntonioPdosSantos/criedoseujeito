// The proof by message in the person's account (decision 0060): to prove the number an account moves to. The
// confirmation of a session opened by a link ended with decision 0063: a link is never a way into the account.
package usuario

import (
	"net/http"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/phoneproof"
)

// numberPurpose is the only proof an account session may ask for, by the name in the request.
const numberPurpose = "number"

func (s *server) accountProofNew(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.passwordSession(w, r)
	if !ok {
		return
	}
	var in struct{ Purpose string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.Purpose != numberPurpose {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Pedido inválido")
		return
	}
	if !s.byProof.Allow(a.ID) || !s.byProofIP.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde um pouco e tente de novo.")
		return
	}
	s.NewProof(w, r, phoneproof.Request{Purpose: phoneproof.Number, Binding: token, AccountID: a.ID})
}

func (s *server) accountProofState(w http.ResponseWriter, r *http.Request) {
	_, token, ok := s.passwordSession(w, r)
	if !ok {
		return
	}
	if r.URL.Query().Get("purpose") != numberPurpose {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Pedido inválido")
		return
	}
	state, err := s.Proof.State(r.Context(), phoneproof.Number, token)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"state": state})
}

func needPassword(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusForbidden, "PASSWORD_REQUIRED", "Entre com e-mail e senha para trocar o número.")
}
