package painel

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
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
		Accepted        bool               `json:"accepted"`
		State           string             `json:"state"`
		PaidUntil       string             `json:"paidUntil"`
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
		out.Accepted = len(out.Acceptances) > 0
		return tx.QueryRow(r.Context(), `SELECT CASE WHEN state = 'PAGA' AND period_end < $2::date THEN 'EM_ATRASO' ELSE state END, to_char(period_end, 'YYYY-MM-DD')
			FROM subscription WHERE tenant_id = $1::uuid`, p.TenantID, today).
			Scan(&out.State, &out.PaidUntil)
	})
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

func (s *server) quoteContract(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in contracts.Request
	if !comum.Decode(w, r, &in) {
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
	s.contractTx(w, r, p, func(tx pgx.Tx, c *contracts.Contract) (any, error) {
		return contracts.Ask(r.Context(), tx, c, in.Request, by, clock.Today())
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
