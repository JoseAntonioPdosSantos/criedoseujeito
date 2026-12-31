package contracts

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"

	"github.com/jackc/pgx/v5"
)

// Signature is a person accepting, as the server saw it. Only the shop's own API builds one.
type Signature struct {
	UserID, Role, Document, UserAgent string
}

// Document is a text presented for acceptance.
type Document struct {
	Version       string `json:"version"`
	Title         string `json:"title"`
	Body          string `json:"body"`
	LegalReviewed bool   `json:"legalReviewed"`
}

// CurrentDocument is the text in force.
func CurrentDocument(ctx context.Context, tx pgx.Tx) (d Document, err error) {
	err = tx.QueryRow(ctx, `SELECT version, title, body, legal_reviewed FROM contract_document ORDER BY published_at DESC, version DESC LIMIT 1`).
		Scan(&d.Version, &d.Title, &d.Body, &d.LegalReviewed)
	return d, err
}

// sign keeps what was accepted, by whom and with which text. It is only added, never changed.
func sign(ctx context.Context, tx pgx.Tx, c Contract, changeID string, by Signature, conditions any) error {
	d, err := CurrentDocument(ctx, tx)
	if err != nil {
		return err
	}
	if by.Document != d.Version {
		return refuse("TERMS_CHANGED", "As condições foram atualizadas. Leia de novo antes de aceitar.")
	}
	raw, err := json.Marshal(conditions)
	if err != nil {
		return err
	}
	sum := sha256.Sum256(append([]byte(d.Body+"\n"), raw...))
	if len(by.UserAgent) > 300 {
		by.UserAgent = by.UserAgent[:300]
	}
	_, err = tx.Exec(ctx, `INSERT INTO contract_acceptance (contract_id, tenant_id, change_id, user_id, role, document, conditions, conditions_hash, user_agent)
		VALUES ($1::uuid, $2::uuid, nullif($3, '')::uuid, $4::uuid, $5, $6, $7::jsonb, $8, $9)`,
		c.ID, c.TenantID, changeID, by.UserID, by.Role, d.Version, raw, hex.EncodeToString(sum[:]), by.UserAgent)
	return err
}

// Accept records the acceptance of an open proposal or, with no change, of the conditions that hold now.
func Accept(ctx context.Context, tx pgx.Tx, c *Contract, changeID string, by Signature, today string) error {
	if changeID == "" {
		if err := sign(ctx, tx, *c, "", by, c.Term); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE contract SET status = 'ACTIVE' WHERE id = $1::uuid AND status = 'AWAITING'`, c.ID); err != nil {
			return err
		}
		return Event(ctx, tx, *c, by.UserID, "ACCEPTED", map[string]any{"term": c.Term.ID})
	}
	list, err := Changes(ctx, tx, c.ID, true)
	if err != nil {
		return err
	}
	for _, x := range list {
		if x.ID != changeID || x.Status != "AWAITING_ACCEPTANCE" {
			continue
		}
		if err := sign(ctx, tx, *c, x.ID, by, x); err != nil {
			return err
		}
		// Accepted late, it waits for the next renewal: it never counts backwards.
		effective := x.EffectiveOn
		if t := c.Term; effective < today {
			effective = today
			if t.EndsOn != nil {
				effective = *t.EndsOn
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE contract_change SET status = 'SCHEDULED', accepted_at = now(), effective_on = $2::date WHERE id = $1::uuid`, x.ID, effective); err != nil {
			return err
		}
		if err := Event(ctx, tx, *c, by.UserID, "ACCEPTED", map[string]any{"change": x.ID}); err != nil {
			return err
		}
		return Process(ctx, tx, c, today)
	}
	return refuse("NOT_OPEN", "Não há essa proposta esperando aceite.")
}
