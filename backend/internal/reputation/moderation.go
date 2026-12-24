package reputation

import (
	"context"
	"errors"
	"slices"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/safety"
)

// Reply is the shop's answer to a review; empty takes it back. The review itself the shop never touches.
func Reply(ctx context.Context, tx pgx.Tx, id, userID, text string) error {
	text = strings.TrimSpace(text)
	if len([]rune(text)) > 1000 {
		return &FieldError{"reply", "Use até 1000 letras."}
	}
	tag, err := tx.Exec(ctx, `UPDATE review SET reply = $2, replied_at = CASE WHEN $2 = '' THEN NULL ELSE now() END,
		replied_by = $3 WHERE id = $1::uuid AND status = 'PUBLISHED'`, id, text, userID)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

// Reasons of a report of a review.
var Reasons = []string{"OFENSIVO", "DADOS_PESSOAIS", "FALSO", "SPAM", "NAO_E_CLIENTE", "OUTRO"}

// Report asks for a person to look at a review. A review is not taken down by reports alone, however many:
// it goes to the queue of the platform.
func Report(ctx context.Context, tx pgx.Tx, tenantID, id string, reporter []byte, reason, detail string, fromShop bool) error {
	if !slices.Contains(Reasons, reason) {
		return &FieldError{"reason", "Escolha o motivo."}
	}
	if len([]rune(detail)) > 500 {
		return &FieldError{"detail", "Use até 500 letras."}
	}
	var found bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM review WHERE id = $1::uuid AND ($2 OR status = 'PUBLISHED'))`, id, fromShop).Scan(&found); err != nil {
		return err
	}
	if !found {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `INSERT INTO review_report (tenant_id, review_id, reporter_mac, reason, detail, from_shop)
		VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`, tenantID, id, reporter, reason, detail, fromShop); err != nil {
		return err
	}
	return db.AsPlatform(ctx, tx, func() error {
		return safety.OpenCase(ctx, tx, tenantID, "REVIEW", "review:"+id, 3, "Avaliação denunciada: "+labels[reason], map[string]any{"reviewId": id, "fromShop": fromShop})
	})
}

// Moderate is the platform's decision on a review. tx is of db.WithTenant.
func Moderate(ctx context.Context, tx pgx.Tx, id, status, note string) error {
	if !slices.Contains([]string{Published, Hidden, Rejected}, status) {
		return &FieldError{"status", "Use PUBLISHED, HIDDEN ou REJECTED."}
	}
	tag, err := tx.Exec(ctx, `UPDATE review SET status = $2, moderation_note = $3, updated_at = now() WHERE id = $1::uuid`, id, status, note)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}

// labels say the reasons in words, for the queue of the platform.
var labels = map[string]string{"OFENSIVO": "ofensiva", "DADOS_PESSOAIS": "dados pessoais", "FALSO": "não é verdadeira", "SPAM": "propaganda",
	"NAO_E_CLIENTE": "não é de um cliente", "OUTRO": "outro motivo", "NAO_ENTREGOU": "não entregou", "PRODUTO_DIFERENTE": "entregou diferente do combinado",
	"COBRANCA": "problema com cobrança", "LOJA_FALSA": "a loja parece falsa", "SEGURANCA_ALIMENTAR": "segurança alimentar"}

// ComplaintReasons of a report of a shop.
var ComplaintReasons = []string{"NAO_ENTREGOU", "PRODUTO_DIFERENTE", "COBRANCA", "LOJA_FALSA", "DADOS_PESSOAIS", "SEGURANCA_ALIMENTAR", "OUTRO"}

// Complaint is a report of a shop, as the platform sees it.
type Complaint struct {
	ID         string `json:"id"`
	Reason     string `json:"reason"`
	Detail     string `json:"detail"`
	Status     string `json:"status"`
	Resolution string `json:"resolution"`
	CreatedAt  string `json:"createdAt"`
}

// ErrTooMany: the same person already has open reports on this shop.
var ErrTooMany = errors.New("reputation: too many open reports")

// Complain records a report and opens a case. follow is the hash of the code the person keeps.
func Complain(ctx context.Context, tx pgx.Tx, tenantID string, reporter, follow, contact []byte, reason, detail string) error {
	detail = strings.TrimSpace(detail)
	if !slices.Contains(ComplaintReasons, reason) {
		return &FieldError{"reason", "Escolha o motivo."}
	}
	if n := len([]rune(detail)); n < 10 || n > 1000 {
		return &FieldError{"detail", "Conte o que aconteceu (10 a 1000 letras)."}
	}
	var open int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM shop_complaint WHERE reporter_mac = $1 AND status IN ('OPEN', 'IN_REVIEW')`, reporter).Scan(&open); err != nil {
		return err
	}
	if open >= 3 {
		return ErrTooMany
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO shop_complaint (tenant_id, reason, detail, contact_cipher, reporter_mac, follow_hash)
		VALUES ($1, $2, $3, $4, $5, $6) RETURNING id::text`, tenantID, reason, detail, contact, reporter, follow).Scan(&id); err != nil {
		return err
	}
	priority := 2
	if reason == "SEGURANCA_ALIMENTAR" || reason == "LOJA_FALSA" {
		priority = 1
	}
	if err := db.AsPlatform(ctx, tx, func() error {
		return safety.OpenCase(ctx, tx, tenantID, "COMPLAINT", "complaint:"+id, priority, "Denúncia: "+labels[reason], map[string]any{"complaintId": id})
	}); err != nil {
		return err
	}
	return safety.Emit(ctx, tx, tenantID, id, safety.ComplaintSent, "public", map[string]any{"reason": reason})
}
