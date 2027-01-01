// Package outbox records the notices of an order for other systems (decision 0075), in the transaction of the change:
// both happen or neither. The application writes it; the database has no rule of its own (decision 0028). A notice says
// the protocol, the state and the day, nothing of who ordered. It only reads and writes the shop of the transaction.
package outbox

import (
	"context"

	"github.com/jackc/pgx/v5"
)

// The events of an order.
const (
	Created   = "order.created"
	Confirmed = "order.confirmed"
	Refused   = "order.refused"
	Cancelled = "order.cancelled"
	Expired   = "order.expired"
)

// Events lists them.
var Events = []string{Created, Confirmed, Refused, Cancelled, Expired}

// Order queues one notice of each order for each address that asked for the kind. With no address it does nothing.
func Order(ctx context.Context, tx pgx.Tx, kind string, orderIDs ...string) error {
	if len(orderIDs) == 0 {
		return nil
	}
	_, err := tx.Exec(ctx, `
		INSERT INTO webhook_delivery (tenant_id, subscription_id, event_id, event_type, body)
		SELECT s.tenant_id, s.id, e.event, $1, json_build_object('id', e.event, 'type', $1::text, 'version', 1,
		    'occurredAt', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
		    'data', json_build_object('protocol', e.protocol, 'status', e.status, 'day', e.day))::text
		FROM (SELECT tenant_id, protocol, status, day, gen_random_uuid() AS event FROM customer_order
		      WHERE id::text = ANY($2) AND EXISTS (SELECT 1 FROM webhook_subscription) OFFSET 0) e
		JOIN webhook_subscription s ON s.tenant_id = e.tenant_id AND s.status = 'ACTIVE' AND $1 = ANY (s.events)`, kind, orderIDs)
	return err
}
