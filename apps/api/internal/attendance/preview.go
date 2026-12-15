package attendance

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// ErrPreview refuses, on the preview link, what a real customer would send.
var ErrPreview = errors.New("attendance: preview link")

// previewPhone is nobody's: no country code starts with these digits.
const previewPhone = "+999000000000"

// Preview returns the address of the shop's own preview, creating it when
// needed. It is a link like any other, marked so that nothing sent counts.
func (l *Links) Preview(ctx context.Context, tx pgx.Tx, tenantID string) (string, error) {
	url, err := l.Ensure(ctx, tx, tenantID, previewPhone, "Prévia", false)
	if err != nil {
		return "", err
	}
	_, err = tx.Exec(ctx, `UPDATE customer_link SET preview = true WHERE phone = $1`, previewPhone)
	return url, err
}
