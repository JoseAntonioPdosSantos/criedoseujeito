package comum

import (
	"context"
	"net/http"
	"net/url"
	"strings"
	"time"

	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/phoneproof"
	"criedoseujeito/api/internal/whatsapp"
)

// The proof of a phone by a message sent to the platform (decision 0060): what the areas that offer it share.

// PlatformNumber is the number people write to, empty while the platform has no connection. Without it nothing of
// this is offered and the codes sent by the shops go on as before.
func (s *Server) PlatformNumber(ctx context.Context) string {
	if !containment.On(ctx, s.Pool, containment.PlatformProof) {
		return ""
	}
	st := s.WhatsApp.Status(ctx, whatsapp.PlatformID)
	if st.State != whatsapp.StateConnected {
		return ""
	}
	return st.Phone
}

// ProofOffer is what the application shows: the code, the message to send and where.
type ProofOffer struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Number  string `json:"number"`
	URL     string `json:"url"`
	Minutes int    `json:"minutes"`
}

// NewProof makes a code for the request and answers with it. It answers itself when it cannot.
func (s *Server) NewProof(w http.ResponseWriter, r *http.Request, req phoneproof.Request) {
	number := s.PlatformNumber(r.Context())
	if number == "" {
		Problem(w, r, http.StatusServiceUnavailable, "PROOF_UNAVAILABLE", "A confirmação por mensagem não está disponível agora.")
		return
	}
	req.Device = device(r.UserAgent())
	code, err := s.Proof.Create(r.Context(), req)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	message := phoneproof.Message(code)
	WriteJSON(w, http.StatusOK, ProofOffer{Code: code, Message: message, Number: number, Minutes: int(phoneproof.TTL / time.Minute),
		URL: "https://wa.me/" + strings.TrimPrefix(number, "+") + "?text=" + strings.ReplaceAll(url.QueryEscape(message), "+", "%20")})
}

// device is the kind of device the warning on WhatsApp names. Nothing else of it is kept.
func device(agent string) string {
	switch {
	case strings.Contains(agent, "iPad") || strings.Contains(agent, "Tablet"):
		return "tablet"
	case strings.Contains(agent, "Mobi") || strings.Contains(agent, "Android") || strings.Contains(agent, "iPhone"):
		return "celular"
	}
	return "computador"
}
