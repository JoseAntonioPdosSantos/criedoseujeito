package painel

import (
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"
	"regexp"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/plans"
)

// The shop's side of its contract (decision 0051): only who is responsible for the shop sees it, asks and accepts.

func (s *server) contractProblem(w http.ResponseWriter, r *http.Request, err error) {
	var refusal *contracts.Refusal
	switch {
	case errors.As(err, &refusal):
		comum.Problem(w, r, http.StatusConflict, refusal.Code, refusal.Message)
	default:
		s.Fail(w, r, err)
	}
}

func (s *server) getContract(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	today := clock.Today()
	// The first look of a shop from before contracts existed writes its own down.
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		if _, err := contracts.Get(r.Context(), tx, p.TenantID, false); !errors.Is(err, contracts.ErrNone) {
			return err
		}
		_, err := contracts.Sync(r.Context(), tx, p.TenantID, "MIGRATION", "", today)
		return err
	})
	if err != nil {
		s.contractProblem(w, r, err)
		return
	}
	var out struct {
		contracts.Detail
		Offers          []contracts.Offer  `json:"offers"`
		Document        contracts.Document `json:"document"`
		PaidContracting bool               `json:"paidContracting"`
		// Pix is where to pay by hand; empty while the platform has no key.
		PixKey    string `json:"pixKey,omitempty"`
		PixHolder string `json:"pixHolder,omitempty"`
		Accepted  bool   `json:"accepted"`
		State     string `json:"state"`
		PaidUntil string `json:"paidUntil"`
	}
	err = db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if out.Detail, err = contracts.ReadDetail(r.Context(), tx, p.TenantID, false); err != nil {
			return err
		}
		if out.Offers, err = contracts.Offers(r.Context(), tx, today); err != nil {
			return err
		}
		if out.Offers, err = contracts.ForShop(r.Context(), tx, out.Offers, out.Contract.Term); err != nil {
			return err
		}
		if out.Document, err = contracts.CurrentDocument(r.Context(), tx); err != nil {
			return err
		}
		settings, err := contracts.ReadSettings(r.Context(), tx)
		if err != nil {
			return err
		}
		out.PaidContracting = settings.PaidContracting
		out.PixKey, out.PixHolder = settings.PixKey, settings.PixHolder
		out.Accepted = len(out.Acceptances) > 0
		return tx.QueryRow(r.Context(), `SELECT CASE WHEN state = 'PAGA' AND period_end < $2::date THEN 'EM_ATRASO' ELSE state END, to_char(period_end, 'YYYY-MM-DD')
			FROM subscription WHERE tenant_id = $1::uuid`, p.TenantID, today).
			Scan(&out.State, &out.PaidUntil)
	})
	if err == nil {
		err = db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
			return contracts.WithFounder(r.Context(), tx, out.Contract, out.Offers, today)
		})
	}
	if err != nil {
		s.contractProblem(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// contractTx runs a change of the shop's own contract, locked.
func (s *server) contractTx(w http.ResponseWriter, r *http.Request, p identity.Principal, fn func(pgx.Tx, *contracts.Contract) (any, error)) {
	var out any
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		c, err := contracts.Get(r.Context(), tx, p.TenantID, true)
		if err != nil {
			return err
		}
		out, err = fn(tx, &c)
		return err
	})
	switch {
	case err != nil:
		s.contractProblem(w, r, err)
	case out == nil:
		w.WriteHeader(http.StatusNoContent)
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

// usage is what the shop uses now, for the check of a smaller plan. It answers the failure itself.
func (s *server) usage(w http.ResponseWriter, r *http.Request, p identity.Principal) (*plans.Usage, bool) {
	var u plans.Usage
	if err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		u, err = plans.UsageOf(r.Context(), tx, p.TenantID)
		return err
	}); err != nil {
		s.Fail(w, r, err)
		return nil, false
	}
	// Without the worker the connections stay unknown, and a plan that tightens them waits.
	if list, err := s.WhatsApp.List(r.Context(), p.TenantID); err == nil {
		u.WhatsApp = len(list)
	}
	return &u, true
}

func (s *server) quoteContract(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in contracts.Request
	if !comum.Decode(w, r, &in) {
		return
	}
	var ok bool
	if in.Used, ok = s.usage(w, r, p); !ok {
		return
	}
	s.contractTx(w, r, p, func(tx pgx.Tx, c *contracts.Contract) (any, error) {
		return contracts.Price(r.Context(), tx, *c, in, clock.Today())
	})
}

type acceptance struct {
	Document string `json:"document"`
	Accept   bool   `json:"accept"`
}

func (s *server) signature(w http.ResponseWriter, r *http.Request, p identity.Principal, in acceptance) (contracts.Signature, bool) {
	if !in.Accept {
		s.FieldProblem(w, r, "accept", "Leia as condições e marque o aceite.")
		return contracts.Signature{}, false
	}
	return contracts.Signature{UserID: p.UserID, Role: string(p.Role), Document: in.Document, UserAgent: r.UserAgent()}, true
}

func (s *server) requestContract(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		contracts.Request
		acceptance
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	by, ok := s.signature(w, r, p, in.acceptance)
	if !ok {
		return
	}
	if in.Used, ok = s.usage(w, r, p); !ok {
		return
	}
	s.contractTx(w, r, p, func(tx pgx.Tx, c *contracts.Contract) (any, error) {
		return contracts.Ask(r.Context(), tx, c, in.Request, by, clock.Today())
	})
}

// uuidText keeps what cannot be an id away from the database.
var uuidText = regexp.MustCompile(`^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$`)

// maxReceipt is the largest proof of payment taken.
const maxReceipt = 5 << 20

// sendReceipt takes the proof of a Pix, as the body of the request, and gives the access at once (decision 0055).
// A picture is written again; a PDF is kept as sent and only ever downloaded.
func (s *server) sendReceipt(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	invoice := r.PathValue("id")
	if !uuidText.MatchString(invoice) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Cobrança não encontrada.")
		return
	}
	if !s.byProductPhoto.Allow("receipt:" + p.TenantID) {
		comum.TooMany(w, r, "Muitos envios. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxReceipt))
	if err != nil {
		comum.Problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "O arquivo é grande demais (máximo 5 MB).")
		return
	}
	kind := "application/pdf"
	if !bytes.HasPrefix(data, []byte("%PDF-")) {
		kind = "image/jpeg"
		if data, _, _, err = photos.Process(data); err != nil {
			comum.Problem(w, r, http.StatusUnprocessableEntity, "INVALID_FILE", "Envie o comprovante em PDF, JPEG, PNG ou WebP.")
			return
		}
	}
	s.contractTx(w, r, p, func(tx pgx.Tx, c *contracts.Contract) (any, error) {
		settings, err := contracts.ReadSettings(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		if settings.PixKey == "" {
			return nil, &contracts.Refusal{Code: "PIX_OFF", Message: "O pagamento por Pix ainda não está disponível. Fale com a plataforma."}
		}
		_, err = contracts.SendReceipt(r.Context(), tx, c, invoice, data, kind, p.UserID, clock.Today())
		return nil, err
	})
}

func (s *server) acceptContract(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ChangeID string `json:"changeId"`
		acceptance
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	by, ok := s.signature(w, r, p, in.acceptance)
	if !ok {
		return
	}
	s.contractTx(w, r, p, func(tx pgx.Tx, c *contracts.Contract) (any, error) {
		return nil, contracts.Accept(r.Context(), tx, c, in.ChangeID, by, clock.Today())
	})
}

func (s *server) withdrawContract(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	s.contractTx(w, r, p, func(tx pgx.Tx, c *contracts.Contract) (any, error) {
		return nil, contracts.Withdraw(r.Context(), tx, *c, r.PathValue("change"), "OWNER", p.UserID)
	})
}

// sandboxPayment receives what a payment provider would tell. It exists only when a sandbox secret is configured, and
// believes only a message signed with it.
func (s *server) sandboxPayment(w http.ResponseWriter, r *http.Request) {
	secret := os.Getenv("MC_BILLING_SANDBOX_SECRET")
	if len(secret) < 16 {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4096))
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(body)
	sent, herr := hex.DecodeString(r.Header.Get("X-Signature"))
	if err != nil || herr != nil || !hmac.Equal(sent, mac.Sum(nil)) {
		comum.Problem(w, r, http.StatusUnauthorized, "BAD_SIGNATURE", "Assinatura inválida")
		return
	}
	var in struct {
		EventID     string `json:"eventId"`
		InvoiceID   string `json:"invoiceId"`
		ShopID      string `json:"shopId"`
		AmountCents int64  `json:"amountCents"`
		Currency    string `json:"currency"`
		Status      string `json:"status"`
	}
	if json.Unmarshal(body, &in) != nil || in.EventID == "" || len(in.EventID) > 100 || in.Currency != "BRL" || in.Status != "PAID" && in.Status != "FAILED" {
		comum.Problem(w, r, http.StatusBadRequest, "INVALID", "Evento inválido")
		return
	}
	var result string
	err = db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		// The same event twice waits for the first and then finds it.
		if _, err := tx.Exec(r.Context(), `SELECT pg_advisory_xact_lock(hashtext($1))`, in.EventID); err != nil {
			return err
		}
		var seen bool
		if err := tx.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM gateway_event WHERE id = $1)`, in.EventID).Scan(&seen); err != nil {
			return err
		}
		if seen {
			result = "DUPLICATE"
			return nil
		}
		// The invoice has to be of the shop the event names.
		var found bool
		if err := tx.QueryRow(r.Context(), `SELECT EXISTS (SELECT 1 FROM invoice WHERE id::text = $1 AND tenant_id::text = $2)`, in.InvoiceID, in.ShopID).Scan(&found); err != nil {
			return err
		}
		if !found {
			return &contracts.Refusal{Code: "NOT_FOUND", Message: "Cobrança não encontrada."}
		}
		result = "FAILED_PAYMENT"
		if in.Status == "PAID" {
			if result, err = contracts.Settle(r.Context(), tx, in.InvoiceID, in.AmountCents, "", "sandbox "+in.EventID, clock.Today()); err != nil {
				return err
			}
		}
		_, err := tx.Exec(r.Context(), `INSERT INTO gateway_event (id, invoice_id, result) VALUES ($1, $2::uuid, $3)`, in.EventID, in.InvoiceID, result)
		return err
	})
	if err != nil {
		s.contractProblem(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"result": result})
}
