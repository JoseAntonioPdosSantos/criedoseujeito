package retention

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
)

// The "wa" schema is the WhatsApp library's own store (decision 0060, finding M3): numbers and names of who wrote,
// with no time limit. No limit has been decided, so nothing is deleted by the system. This only says what is there
// and what a limit of so many days would take, by running the deletions inside a transaction that is always rolled
// back. It runs with the role that owns the schema.

// WhatsAppTable is one table of the store.
type WhatsAppTable struct {
	Table string
	Rows  int64
	// Numbers counts rows that hold a phone number; Plus, those written with a "+".
	Numbers, Plus int64
	// Dated tables can be aged; the others carry no date, so no time limit can be applied to them as they are.
	Dated bool
	// WouldDelete is what a run over the limit would remove, up to the limit of rows.
	WouldDelete int64
}

var whatsAppTables = []struct {
	name   string
	number string // expression of the identifier of the other person, or "" when the table holds none
	age    string // column with the date, and the unit it is in
	millis bool
}{
	{name: "whatsmeow_contacts", number: "their_jid"},
	{name: "whatsmeow_lid_map", number: "pn"},
	{name: "whatsmeow_chat_settings", number: "chat_jid"},
	{name: "whatsmeow_message_secrets", number: "chat_jid"},
	{name: "whatsmeow_identity_keys", number: "their_id"},
	{name: "whatsmeow_sessions", number: "their_id"},
	{name: "whatsmeow_sender_keys", number: "sender_id"},
	{name: "whatsmeow_privacy_tokens", number: "their_jid", age: "timestamp"},
	{name: "whatsmeow_retry_buffer", number: "chat_jid", age: "timestamp", millis: true},
	{name: "whatsmeow_event_buffer", age: "insert_timestamp", millis: true},
}

// WhatsAppReport is the dry run. It changes nothing.
func WhatsAppReport(ctx context.Context, conn *pgx.Conn, olderThan time.Duration, limit int, now time.Time) ([]WhatsAppTable, error) {
	if olderThan < 24*time.Hour || limit < 1 {
		return nil, errors.New("retention: give a limit of at least a day and of at least one row")
	}
	tx, err := conn.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(context.WithoutCancel(ctx))
	var out []WhatsAppTable
	for _, t := range whatsAppTables {
		r := WhatsAppTable{Table: t.name, Dated: t.age != ""}
		number := "''"
		if t.number != "" {
			number = t.number
		}
		// The names are the fixed ones above, never typed by anyone.
		if err := tx.QueryRow(ctx, `SELECT count(*), count(*) FILTER (WHERE `+number+` ~ '[0-9]{8}'), count(*) FILTER (WHERE `+number+` LIKE '+%')
			FROM wa.`+t.name).Scan(&r.Rows, &r.Numbers, &r.Plus); err != nil {
			return nil, err
		}
		if r.Dated {
			cutoff := now.Add(-olderThan).Unix()
			if t.millis {
				cutoff = now.Add(-olderThan).UnixMilli()
			}
			tag, err := tx.Exec(ctx, `DELETE FROM wa.`+t.name+` WHERE ctid IN (SELECT ctid FROM wa.`+t.name+` WHERE `+t.age+` < $1 LIMIT $2)`, cutoff, limit)
			if err != nil {
				return nil, err
			}
			r.WouldDelete = tag.RowsAffected()
		}
		out = append(out, r)
	}
	return out, nil
}
