package personal

import (
	"context"
	"errors"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/mailer"
)

// Remind writes, once for each date, to who asked to be reminded and still allows it. It suggests; it buys nothing.
// Only the confirmed e-mail of the account is written to, never a telephone.
func Remind(ctx context.Context, pool *pgxpool.Pool, mail mailer.Sender, origin string, now time.Time) (sent int, err error) {
	if mail == nil || !feature.On(ctx, pool, feature.Personal) {
		return 0, nil
	}
	rows, err := pool.Query(ctx, `SELECT o.id::text, o.label, o.month, o.day, o.year, o.lead_days, a.email::text, coalesce(a.timezone, '')
		FROM account_occasion o JOIN customer_account a ON a.id = o.account_id
		WHERE o.remind AND NOT o.paused AND a.email_verified_at IS NOT NULL
		  AND EXISTS (SELECT 1 FROM account_consent c WHERE c.account_id = a.id AND c.purpose = $1 AND c.revoked_at IS NULL)`, Reminders)
	if err != nil {
		return 0, err
	}
	type due struct {
		id, label, email, zone string
		month, day, lead       int
		year                   *int
	}
	var all []due
	var d due
	if _, err := pgx.ForEachRow(rows, []any{&d.id, &d.label, &d.month, &d.day, &d.year, &d.lead, &d.email, &d.zone}, func() error {
		all = append(all, d)
		return nil
	}); err != nil {
		return 0, err
	}
	for _, d := range all {
		zone, err := time.LoadLocation(d.zone)
		if err != nil || d.zone == "" {
			zone, _ = time.LoadLocation("America/Sao_Paulo")
		}
		local := now.In(zone)
		next, ok := Next(d.month, d.day, d.year, local)
		today := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, time.UTC)
		if !ok || next.Sub(today) > time.Duration(d.lead)*24*time.Hour {
			continue
		}
		// Taken before sending, with the consent read again in the same statement: never twice, and never after it ended.
		var id string
		err = pool.QueryRow(ctx, `INSERT INTO occasion_reminder (occasion_id, due)
			SELECT o.id, $2 FROM account_occasion o WHERE o.id::text = $1 AND o.remind AND NOT o.paused
			  AND EXISTS (SELECT 1 FROM account_consent c WHERE c.account_id = o.account_id AND c.purpose = $3 AND c.revoked_at IS NULL)
			ON CONFLICT DO NOTHING RETURNING occasion_id::text`, d.id, next, Reminders).Scan(&id)
		if errors.Is(err, pgx.ErrNoRows) {
			continue
		}
		if err != nil {
			return sent, err
		}
		body := "Você pediu para ser lembrado: \"" + d.label + "\" é em " + next.Format("02/01/2006") + ".\n\n" +
			"Veja opções com os preços de hoje: " + origin + "/conta#datas\nNada é comprado sozinho.\n\n" +
			"Para pausar ou parar os avisos, use o mesmo endereço."
		if err := mail.Send(ctx, d.email, "Lembrete: "+d.label, body); err != nil {
			// Given back, to be tried in the next round.
			_, _ = pool.Exec(ctx, `DELETE FROM occasion_reminder WHERE occasion_id = $1 AND due = $2`, id, next)
			return sent, err
		}
		sent++
	}
	return sent, nil
}

// Run sends what is due, now and every hour.
func Run(ctx context.Context, pool *pgxpool.Pool, mail mailer.Sender, origin string, log *slog.Logger) {
	tick := time.NewTicker(time.Hour)
	defer tick.Stop()
	for {
		if _, err := Remind(ctx, pool, mail, origin, time.Now()); err != nil && ctx.Err() == nil {
			log.Error("occasion reminders", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
	}
}
