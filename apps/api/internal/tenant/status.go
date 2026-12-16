package tenant

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// ErrBadStatus is a status the platform may not set by hand.
var ErrBadStatus = errors.New("tenant: status must be ATIVA or SUSPENSA")

// SetStatus activates or suspends a shop. A closed or rejected shop stays as it is.
// It reports whether a shop was changed. The caller runs it with the platform role.
func SetStatus(ctx context.Context, tx pgx.Tx, id, status string) (bool, error) {
	if status != "ATIVA" && status != "SUSPENSA" {
		return false, ErrBadStatus
	}
	tag, err := tx.Exec(ctx, `UPDATE tenant SET status = $2 WHERE id = $1::uuid AND status IN ('ATIVA', 'SUSPENSA', 'PENDENTE')`, id, status)
	return tag.RowsAffected() > 0, err
}
