package admin

import (
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// adminReceipts is the queue of proofs of payment whose charge is still open: waiting ones first.
func (s *server) adminReceipts(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	type receipt struct {
		ID     string    `json:"id"`
		Shop   string    `json:"shop"`
		Plan   string    `json:"plan"`
		Cents  int64     `json:"amountCents"`
		Kind   string    `json:"kind"`
		Status string    `json:"status"`
		Reason string    `json:"reason"`
		SentAt time.Time `json:"sentAt"`
		Type   string    `json:"contentType"`
	}
	s.commercial(w, r, a, "", func(tx pgx.Tx) (any, error) {
		list, err := rows[receipt](r, tx, `SELECT r.id::text, t.display_name, s.plan, i.amount_cents, i.kind, r.status, r.reason, r.sent_at, r.content_type
			FROM payment_receipt r JOIN invoice i ON i.id = r.invoice_id JOIN tenant t ON t.id = r.tenant_id JOIN subscription s ON s.tenant_id = r.tenant_id
			WHERE i.status = 'OPEN' AND r.sent_at = (SELECT max(sent_at) FROM payment_receipt x WHERE x.invoice_id = r.invoice_id)
			ORDER BY (r.status <> 'PENDING'), r.sent_at LIMIT 200`)
		return map[string]any{"receipts": list}, err
	})
}

// adminReceiptFile hands the file over as a download: what a shop sent is never opened as a page of the platform.
func (s *server) adminReceiptFile(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var content []byte
	var kind string
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		return tx.QueryRow(r.Context(), `SELECT content, content_type FROM payment_receipt WHERE id = $1::uuid`, id).Scan(&content, &kind)
	})
	if err != nil {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Comprovante não encontrado")
		return
	}
	name := "comprovante-" + id[:8] + ".jpg"
	if kind == "application/pdf" {
		name = "comprovante-" + id[:8] + ".pdf"
	}
	w.Header().Set("Content-Type", kind)
	w.Header().Set("Content-Disposition", `attachment; filename="`+name+`"`)
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write(content)
}

func (s *server) adminReceiptDecision(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in struct {
		Decision string `json:"decision"` // CONFIRM, WARN or BLOCK
		Reason   string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	reason := strings.TrimSpace(in.Reason)
	switch {
	case in.Decision != "CONFIRM" && in.Decision != "WARN" && in.Decision != "BLOCK":
		s.FieldProblem(w, r, "decision", "Decisão desconhecida.")
		return
	case in.Decision != "CONFIRM" && (reason == "" || len([]rune(reason)) > 200):
		s.FieldProblem(w, r, "reason", "Diga o motivo, em até 200 letras.")
		return
	}
	s.commercial(w, r, a, "RECEIPT_"+in.Decision, func(tx pgx.Tx) (any, error) {
		return nil, contracts.DecideReceipt(r.Context(), tx, id, in.Decision, reason, a.UserID, clock.Today())
	})
}
