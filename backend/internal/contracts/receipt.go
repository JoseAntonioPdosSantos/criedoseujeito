package contracts

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// SendReceipt keeps the proof of a Pix of an open charge of the shop and gives the access at once: the platform trusts
// who contracts and checks afterwards (decision 0055). The charge stays open until then. It reports the receipt.
func SendReceipt(ctx context.Context, tx pgx.Tx, c *Contract, invoiceID string, content []byte, contentType, by, today string) (id string, err error) {
	var kind, status string
	var n int
	var change *string
	err = tx.QueryRow(ctx, `SELECT kind, status, months, change_id::text FROM invoice WHERE id = $1::uuid AND tenant_id = $2::uuid FOR UPDATE`,
		invoiceID, c.TenantID).Scan(&kind, &status, &n, &change)
	if errors.Is(err, pgx.ErrNoRows) || err == nil && status != "OPEN" {
		return "", refuse("NOT_FOUND", "Cobrança não encontrada ou já encerrada.")
	}
	if err != nil {
		return "", err
	}
	var last, until string
	err = tx.QueryRow(ctx, `SELECT status, to_char(paid_until, 'YYYY-MM-DD') FROM payment_receipt WHERE invoice_id = $1::uuid ORDER BY sent_at DESC LIMIT 1`,
		invoiceID).Scan(&last, &until)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		if until, err = release(ctx, tx, c, invoiceID, kind, n, change, today); err != nil {
			return "", err
		}
	case err != nil:
		return "", err
	case last == "PENDING":
		return "", refuse("RECEIPT_WAITING", "O comprovante desta cobrança já está em conferência.")
	case last == "BLOCKED":
		return "", refuse("RECEIPT_BLOCKED", "Esta cobrança foi bloqueada. Fale com a plataforma.")
	}
	// A second proof of the same charge keeps what the first one gave: nothing is added twice.
	if err := tx.QueryRow(ctx, `INSERT INTO payment_receipt (invoice_id, contract_id, tenant_id, content, content_type, paid_until, sent_by)
		VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6::date, $7::uuid) RETURNING id::text`,
		invoiceID, c.ID, c.TenantID, content, contentType, until, by).Scan(&id); err != nil {
		return "", err
	}
	if err := Event(ctx, tx, *c, by, "RECEIPT_SENT", map[string]any{"invoice": invoiceID, "until": until}); err != nil {
		return "", err
	}
	return id, Process(ctx, tx, c, today)
}

// release puts into effect what a charge pays for and says until when it goes.
func release(ctx context.Context, tx pgx.Tx, c *Contract, invoiceID, kind string, months int, change *string, today string) (string, error) {
	var periodEnd string
	if err := tx.QueryRow(ctx, `SELECT to_char(period_end, 'YYYY-MM-DD') FROM subscription WHERE tenant_id = $1::uuid`, c.TenantID).Scan(&periodEnd); err != nil {
		return "", err
	}
	// An upgrade starts today. A renewal pays for its own period, however late it is paid.
	until := AddMonths(today, months)
	if kind == "RENEWAL" {
		// The paid plan already ended: nothing opens again.
		if c.Term.Cycle == None {
			return periodEnd, nil
		}
		var covers string
		if err := tx.QueryRow(ctx, `SELECT to_char(coalesce((SELECT ends_on FROM contract_term WHERE 'term:' || id = i.dedupe),
			(i.due_on + make_interval(months => i.months))::date), 'YYYY-MM-DD') FROM invoice i WHERE i.id = $1::uuid`, invoiceID).Scan(&covers); err != nil {
			return "", err
		}
		until = max(periodEnd, covers)
	}
	if kind == "UPGRADE" && change != nil {
		list, err := Changes(ctx, tx, c.ID, true)
		if err != nil {
			return "", err
		}
		for _, x := range list {
			if x.ID == *change {
				s, err := ReadSettings(ctx, tx)
				if err != nil {
					return "", err
				}
				if err := apply(ctx, tx, c, x, today, s); err != nil {
					return "", err
				}
			}
		}
	}
	_, err := tx.Exec(ctx, `UPDATE subscription SET state = 'PAGA', period_end = $2::date, updated_at = now() WHERE tenant_id = $1::uuid`, c.TenantID, until)
	return until, err
}

// DecideReceipt is what the platform does after looking: CONFIRM settles the charge; WARN tells the shop there is a
// problem and keeps its access; BLOCK holds it to the free plan's limits while the charge is open.
func DecideReceipt(ctx context.Context, tx pgx.Tx, receiptID, decision, reason, actor, today string) error {
	var tenantID, invoiceID, status string
	var due int64
	err := tx.QueryRow(ctx, `SELECT r.tenant_id::text, r.invoice_id::text, r.status, i.amount_cents
		FROM payment_receipt r JOIN invoice i ON i.id = r.invoice_id WHERE r.id = $1::uuid`, receiptID).Scan(&tenantID, &invoiceID, &status, &due)
	if errors.Is(err, pgx.ErrNoRows) {
		return refuse("NOT_FOUND", "Comprovante não encontrado.")
	}
	if err != nil {
		return err
	}
	if decision == "CONFIRM" {
		_, err := Settle(ctx, tx, invoiceID, due, actor, "Pix conferido pelo comprovante", today)
		return err
	}
	to, message := "REFUSED", "Há um problema com o comprovante do seu pagamento: "+reason+" Envie um novo comprovante ou fale com a plataforma. Seu acesso continua liberado por enquanto."
	if decision == "BLOCK" {
		to, message = "BLOCKED", "Os recursos pagos foram bloqueados: "+reason+" Fale com a plataforma. Nada foi apagado."
	}
	c, err := Get(ctx, tx, tenantID, true)
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE payment_receipt r SET status = $2, reason = $3, decided_by = $4::uuid, decided_at = now()
		WHERE r.id = $1::uuid AND r.status <> 'CONFIRMED' AND EXISTS (SELECT 1 FROM invoice i WHERE i.id = r.invoice_id AND i.status = 'OPEN')
		AND r.sent_at = (SELECT max(sent_at) FROM payment_receipt x WHERE x.invoice_id = r.invoice_id)`, receiptID, to, reason, actor)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return refuse("DECIDED", "Este comprovante já foi decidido ou há um mais novo.")
	}
	if err := Notice(ctx, tx, c, "RECEIPT", receiptID+":"+to, message); err != nil {
		return err
	}
	if err := Event(ctx, tx, c, actor, "RECEIPT_"+to, map[string]any{"invoice": invoiceID, "reason": reason}); err != nil {
		return err
	}
	return Process(ctx, tx, &c, today)
}
