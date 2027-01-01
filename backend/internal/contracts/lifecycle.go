package contracts

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
)

// apply puts an accepted change into effect from a day.
func apply(ctx context.Context, tx pgx.Tx, c *Contract, x Change, from string, s Settings) error {
	t := c.Term
	if x.Kind == "CANCEL" || x.Kind == "NO_RENEW" {
		done, err := goFree(ctx, tx, c, from, "CANCELLED_TO_FREE", s)
		if err != nil {
			return err
		}
		if !done {
			return decide(ctx, tx, x.ID, "NOT_APPLIED", "Não há plano gratuito configurado.")
		}
		if err := dropFounderEnd(ctx, tx, c.ID); err != nil {
			return err
		}
		return decide(ctx, tx, x.ID, "APPLIED", "")
	}
	if x.versionID == nil || x.PriceCents == nil || x.Cycle == nil {
		return decide(ctx, tx, x.ID, "NOT_APPLIED", "Mudança incompleta.")
	}
	raise := MonthlyCents(*x.Cycle, *x.PriceCents) > MonthlyCents(t.Cycle, t.PriceCents)
	// What was true when programmed is checked again now.
	if x.Origin == "PLATFORM" && raise {
		locked, err := priceLocked(ctx, tx, c.ID, from)
		if err != nil {
			return err
		}
		if locked {
			return decide(ctx, tx, x.ID, "NOT_APPLIED", "Há um benefício que preserva o preço.")
		}
		if t.ProtectedUntil != nil && from < *t.ProtectedUntil && !x.accepted {
			return decide(ctx, tx, x.ID, "NOT_APPLIED", "O preço ainda estava protegido.")
		}
	}
	n := terms{versionID: *x.versionID, offerID: x.offerID, cycle: *x.Cycle, price: *x.PriceCents, starts: from, autoRenew: true, reason: "ADJUSTED"}
	switch x.Kind {
	case "UPGRADE":
		n.reason = "UPGRADED"
	case "PLAN":
		n.reason = "PLAN_CHANGED"
	}
	if err := tx.QueryRow(ctx, `SELECT name, limits FROM plan_version WHERE id = $1::uuid`, n.versionID).Scan(&n.planName, &n.limits); err != nil {
		return err
	}
	if x.Kind == "PRICE" { // the price alone: what was contracted stays
		n.limits, n.planName = t.Limits, t.PlanName
	}
	if n.price == 0 {
		n.cycle = None
	}
	if n.cycle != None {
		// A new cycle or an upgrade starts counting again from today.
		if n.cycle != t.Cycle || x.Kind == "UPGRADE" {
			c.AnchorOn = from
		}
		end := Anniversary(c.AnchorOn, from, months(n.cycle))
		n.ends = &end
		n.protected = t.ProtectedUntil
		if raise || x.Kind == "UPGRADE" || n.cycle != t.Cycle {
			n.protected = protection(n.cycle, from, end, s)
		}
	}
	if err := put(ctx, tx, c, n, ""); err != nil {
		return err
	}
	if t.Cycle == None && n.cycle != None {
		// Coming from a free plan, what is paid for counts from the new term. A change between paid terms forgives no debt.
		if _, err := tx.Exec(ctx, `UPDATE subscription SET state = 'PAGA', period_end = greatest(period_end, $2::date)
			WHERE tenant_id = $1::uuid AND state <> 'CANCELADA'`, c.TenantID, from); err != nil {
			return err
		}
	}
	if err := decide(ctx, tx, x.ID, "APPLIED", ""); err != nil {
		return err
	}
	// Another plan or cycle in effect: what was to follow the founder's price no longer applies.
	if x.Origin == "OWNER" {
		if err := dropFounderEnd(ctx, tx, c.ID); err != nil {
			return err
		}
	}
	if x.founderMonths != nil && x.founderList != nil {
		return seatFounder(ctx, tx, c, x, from)
	}
	return nil
}

// goFree ends the paid plan: the same contract goes on, on the free plan. Nothing is erased. It reports false when no
// free plan is configured, and then nothing changes.
func goFree(ctx context.Context, tx pgx.Tx, c *Contract, from, reason string, s Settings) (bool, error) {
	free, err := freePlan(ctx, tx, s)
	if err != nil || free == nil {
		return false, err
	}
	if _, err := tx.Exec(ctx, `UPDATE subscription SET restricted = false, state = 'PAGA', period_end = $2::date WHERE tenant_id = $1::uuid`, c.TenantID, from); err != nil {
		return false, err
	}
	if err := put(ctx, tx, c, terms{versionID: free.id, planName: free.name, cycle: None, limits: free.limits, starts: from, autoRenew: true, reason: reason}, ""); err != nil {
		return false, err
	}
	// Nothing paid is charged after the end.
	if _, err := tx.Exec(ctx, `UPDATE invoice SET status = 'VOID' WHERE contract_id = $1::uuid AND status = 'OPEN' AND kind = 'RENEWAL' AND due_on >= $2::date`, c.ID, from); err != nil {
		return false, err
	}
	if c.Status == "SUSPENDED" {
		c.Status = "ACTIVE"
		if _, err := tx.Exec(ctx, `UPDATE contract SET status = 'ACTIVE' WHERE id = $1::uuid`, c.ID); err != nil {
			return false, err
		}
	}
	return true, Notice(ctx, tx, *c, "FREE", c.Term.ID, "Sua assinatura paga terminou e a loja continua no plano "+free.name+". Nada foi apagado.")
}

// renew goes on with the same conditions, from where the term ended to the first anniversary after until.
func renew(ctx context.Context, tx pgx.Tx, c *Contract, until string) error {
	t := c.Term
	end := Anniversary(c.AnchorOn, until, months(t.Cycle))
	return put(ctx, tx, c, terms{versionID: t.VersionID, offerID: t.OfferID, planName: t.PlanName, cycle: t.Cycle, price: t.PriceCents,
		limits: t.Limits, starts: *t.EndsOn, ends: &end, protected: t.ProtectedUntil, autoRenew: t.AutoRenew, reason: "RENEWED"}, "")
}

// Process brings one locked contract up to a day: due changes, renewal, what it owes, what is late and what has to be
// told. Running it again the same day changes nothing.
func Process(ctx context.Context, tx pgx.Tx, c *Contract, today string) error {
	s, err := ReadSettings(ctx, tx)
	if err != nil {
		return err
	}
	list, err := Changes(ctx, tx, c.ID, true)
	if err != nil {
		return err
	}
	applied := false
	for _, x := range list {
		if x.EffectiveOn > today || x.Status == "AWAITING_PAYMENT" {
			continue
		}
		if x.Status == "AWAITING_ACCEPTANCE" { // silence changes nothing
			if err := Notice(ctx, tx, *c, "ACCEPTANCE", x.ID, "Há uma proposta para o seu plano esperando o seu aceite. Até lá valem as condições atuais."); err != nil {
				return err
			}
			continue
		}
		if applied { // one change at a time; the other side's was set aside by the first
			if err := decide(ctx, tx, x.ID, "CANCELLED", "Outra mudança entrou antes."); err != nil {
				return err
			}
			continue
		}
		// Running late, the old conditions hold up to today: nothing changes backwards.
		if t := c.Term; t.EndsOn != nil && *t.EndsOn < today {
			day := date(today).AddDate(0, 0, -1).Format("2006-01-02")
			if err := renew(ctx, tx, c, day); err != nil {
				return err
			}
			if _, err := tx.Exec(ctx, `UPDATE contract_term SET closed_on = $2::date WHERE id = $1::uuid`, c.Term.ID, today); err != nil {
				return err
			}
		}
		if err := apply(ctx, tx, c, x, today, s); err != nil {
			return err
		}
		applied = true
	}
	if t := c.Term; t.EndsOn != nil && *t.EndsOn <= today {
		if t.AutoRenew {
			err = renew(ctx, tx, c, today)
		} else if _, err = goFree(ctx, tx, c, today, "NOT_RENEWED", s); err == nil && c.Term.Cycle != None {
			err = renew(ctx, tx, c, today) // no free plan to go to: the shop is not left with nothing
		}
		if err != nil {
			return err
		}
	}
	if err := money(ctx, tx, c, today, s); err != nil {
		return err
	}
	if t := c.Term; t.Cycle == Annual && t.EndsOn != nil && date(today).AddDate(0, 0, s.NoticeDays).Format("2006-01-02") >= *t.EndsOn {
		if err := Notice(ctx, tx, *c, "RENEWAL", t.ID, "Seu plano anual "+t.PlanName+" renova em "+brDay(*t.EndsOn)+" nas mesmas condições."); err != nil {
			return err
		}
	}
	return project(ctx, tx, *c, today) // benefits start and end by date
}

// money issues what the term owes and applies the late-payment policy, both only when turned on.
func money(ctx context.Context, tx pgx.Tx, c *Contract, today string, s Settings) error {
	t := c.Term
	var state, periodEnd string
	var restricted bool
	if err := tx.QueryRow(ctx, `SELECT state, to_char(period_end, 'YYYY-MM-DD'), restricted FROM subscription WHERE tenant_id = $1::uuid`, c.TenantID).
		Scan(&state, &periodEnd, &restricted); err != nil {
		return err
	}
	if t.Cycle == None || state == "CANCELADA" {
		return nil
	}
	// A new period not yet paid for is charged; an upgrade has its own charge.
	if s.IssueInvoices && state == "PAGA" && t.StartsOn >= periodEnd && (t.Reason == "RENEWED" || t.Reason == "ADJUSTED" || t.Reason == "PLAN_CHANGED") {
		if _, err := tx.Exec(ctx, `INSERT INTO invoice (contract_id, tenant_id, kind, amount_cents, due_on, months, dedupe)
			VALUES ($1::uuid, $2::uuid, 'RENEWAL', $3, $4::date, $5, 'term:' || $6) ON CONFLICT (dedupe) DO NOTHING`,
			c.ID, c.TenantID, t.PriceCents, t.StartsOn, months(t.Cycle), t.ID); err != nil {
			return err
		}
	}
	late := int(date(today).Sub(date(periodEnd)).Hours() / 24)
	if late > 0 {
		if err := Notice(ctx, tx, *c, "LATE", c.ID+":"+periodEnd, "O pagamento do seu plano venceu em "+brDay(periodEnd)+"."); err != nil {
			return err
		}
	}
	restrict := func(on bool, status string) error {
		if _, err := tx.Exec(ctx, `UPDATE subscription SET restricted = $2 WHERE tenant_id = $1::uuid`, c.TenantID, on); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE contract SET status = $2 WHERE id = $1::uuid`, c.ID, status); err != nil {
			return err
		}
		c.Status = status
		return Event(ctx, tx, *c, "", "ACCESS_"+status, map[string]any{"daysLate": late})
	}
	switch {
	case s.RestrictLate && late > s.CloseAfterDays:
		_, err := goFree(ctx, tx, c, today, "CLOSED_FOR_DEBT", s)
		return err
	case s.RestrictLate && late > s.GraceDays && !restricted:
		if err := restrict(true, "SUSPENDED"); err != nil {
			return err
		}
		return Notice(ctx, tx, *c, "RESTRICTED", c.ID+":"+periodEnd, "Os recursos pagos foram restritos por falta de pagamento. Encomendas já recebidas continuam disponíveis.")
	case restricted && (late <= s.GraceDays || !s.RestrictLate):
		return restrict(false, "ACTIVE")
	}
	return nil
}

// Settle records that an invoice was paid. Paying twice changes nothing; a payment of something voided is kept to be
// reconciled and reopens nothing.
func Settle(ctx context.Context, tx pgx.Tx, invoiceID string, amount int64, actor, note, today string) (result string, err error) {
	var contractID, tenantID, kind, status string
	var due int64
	var n int
	var change *string
	err = tx.QueryRow(ctx, `SELECT contract_id::text, tenant_id::text, kind, status, amount_cents, months, change_id::text
		FROM invoice WHERE id = $1::uuid FOR UPDATE`, invoiceID).Scan(&contractID, &tenantID, &kind, &status, &due, &n, &change)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", refuse("NOT_FOUND", "Cobrança não encontrada.")
	}
	if err != nil {
		return "", err
	}
	if status == "PAID" {
		return "ALREADY_PAID", nil
	}
	if amount != due {
		return "", refuse("WRONG_AMOUNT", "O valor não confere com a cobrança.")
	}
	c, err := Get(ctx, tx, tenantID, true)
	if err != nil {
		return "", err
	}
	if status == "VOID" {
		return "VOID_TO_RECONCILE", Event(ctx, tx, c, actor, "PAYMENT_TO_RECONCILE", map[string]any{"amountCents": amount, "invoice": invoiceID})
	}
	// A receipt already gave the access (decision 0055): what is left is to write the payment down.
	var until string
	err = tx.QueryRow(ctx, `SELECT to_char(paid_until, 'YYYY-MM-DD') FROM payment_receipt WHERE invoice_id = $1::uuid ORDER BY sent_at DESC LIMIT 1`, invoiceID).Scan(&until)
	released := err == nil
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return "", err
	}
	// The paid plan already ended: the debt is settled and nothing opens again.
	if kind == "RENEWAL" && c.Term.Cycle == None {
		var periodEnd string
		if err := tx.QueryRow(ctx, `SELECT to_char(period_end, 'YYYY-MM-DD') FROM subscription WHERE tenant_id = $1::uuid`, tenantID).Scan(&periodEnd); err != nil {
			return "", err
		}
		if err := paid(ctx, tx, invoiceID, actor); err != nil {
			return "", err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO payment (tenant_id, amount_cents, months, note, paid_until, recorded_by)
			VALUES ($1::uuid, $2, $3, $4, $5::date, nullif($6, '')::uuid)`, tenantID, amount, n, note, periodEnd, actor); err != nil {
			return "", err
		}
		return "PAID_AFTER_CLOSE", Event(ctx, tx, c, actor, "PAYMENT_TO_RECONCILE", map[string]any{"amountCents": amount, "invoice": invoiceID})
	}
	if err := paid(ctx, tx, invoiceID, actor); err != nil {
		return "", err
	}
	if !released {
		if until, err = release(ctx, tx, &c, invoiceID, kind, n, change, today); err != nil {
			return "", err
		}
	}
	if _, err := tx.Exec(ctx, `INSERT INTO payment (tenant_id, amount_cents, months, note, paid_until, recorded_by)
		VALUES ($1::uuid, $2, $3, $4, $5::date, nullif($6, '')::uuid)`, tenantID, amount, n, note, until, actor); err != nil {
		return "", err
	}
	if err := Event(ctx, tx, c, actor, "PAID", map[string]any{"amountCents": amount, "until": until}); err != nil {
		return "", err
	}
	return "PAID", Process(ctx, tx, &c, today)
}

// paid closes a charge and whatever proof of it was waiting.
func paid(ctx context.Context, tx pgx.Tx, invoiceID, actor string) error {
	if _, err := tx.Exec(ctx, `UPDATE invoice SET status = 'PAID', paid_at = now() WHERE id = $1::uuid`, invoiceID); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `UPDATE payment_receipt SET status = 'CONFIRMED', decided_by = nullif($2, '')::uuid, decided_at = now()
		WHERE invoice_id = $1::uuid AND status <> 'CONFIRMED'`, invoiceID, actor)
	return err
}
