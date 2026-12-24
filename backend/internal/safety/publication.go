package safety

import (
	"context"
	"errors"
	"slices"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/trust"
	"criedoseujeito/api/internal/verify"
)

// Rules says what publishing asks for, by how the system is set up.
type Rules struct {
	// Gate keeps new shops private until their owner asks to publish.
	Gate bool
	// RequireEmail and RequirePhone ask for confirmed contacts; they are on when there is a way to confirm them.
	RequireEmail, RequirePhone bool
	// ScoreBlocks sends a publication to a person when the risk score asks for it. Off is shadow mode: the score
	// is recorded and nothing else.
	ScoreBlocks bool
}

// Requirement is one thing the owner sees in the list.
type Requirement struct {
	ID       string `json:"id"`
	Label    string `json:"label"`
	Required bool   `json:"required"`
	Done     bool   `json:"done"`
	// Note explains a requirement that cannot be met or is not asked for.
	Note string `json:"note,omitempty"`
}

// Publication is where a shop stands.
type Publication struct {
	// State: PUBLISHED, BLOCKED, IN_REVIEW, READY (may ask) or PENDING (something missing).
	State         string `json:"state"`
	BlockedReason string `json:"blockedReason,omitempty"`
	// Note: what the platform asked the shop to check.
	Note         string            `json:"note,omitempty"`
	Kind         string            `json:"kind"`
	Requirements []Requirement     `json:"requirements"`
	Company      *registry.Company `json:"company,omitempty"`
	CNPJ         string            `json:"cnpj,omitempty"`
	CPFEnding    string            `json:"cpfEnding,omitempty"`
	Phone        string            `json:"phone,omitempty"`
	PhoneChannel bool              `json:"phoneChannel"` // a code can be sent
}

// The states of a publication.
const (
	Published = "PUBLISHED"
	Blocked   = "BLOCKED"
	InReview  = "IN_REVIEW"
	Ready     = "READY"
	Pending   = "PENDING"
)

var irregular = []string{registry.Suspended, registry.Unfit, registry.Closed, registry.Void}

// ErrIncomplete refuses a publication with a requirement missing.
var ErrIncomplete = errors.New("safety: a requirement is missing")

// Status reads where the shop stands. userID is its owner.
func Status(ctx context.Context, pool *pgxpool.Pool, vault *verify.Vault, rules Rules, tenantID, userID string) (p Publication, err error) {
	err = db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		p, err = status(ctx, tx, vault, rules, userID)
		return err
	})
	return p, err
}

func status(ctx context.Context, tx pgx.Tx, vault *verify.Vault, rules Rules, userID string) (p Publication, err error) {
	var published, blocked bool
	if err = tx.QueryRow(ctx, `SELECT kind, published, blocked, blocked_reason, review_note,
		coalesce((SELECT cnpj FROM company_claim WHERE tenant_id = t.id), '') FROM tenant t WHERE t.id = `+thisShop).
		Scan(&p.Kind, &published, &blocked, &p.BlockedReason, &p.Note, &p.CNPJ); err != nil {
		return p, err
	}
	var emailDone, phoneDone bool
	var cpf []byte
	err = tx.QueryRow(ctx, `SELECT email_verified_at IS NOT NULL, phone_verified_at IS NOT NULL, phone, cpf_cipher
		FROM account_identity WHERE user_id = $1`, userID).Scan(&emailDone, &phoneDone, &p.Phone, &cpf)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return p, err
	}
	if len(cpf) > 0 && vault != nil {
		if plain, err := vault.Open(cpf, userID); err == nil && len(plain) == 11 {
			p.CPFEnding = plain[6:9] + "-" + plain[9:]
		}
	}
	if p.Company, err = LatestCompany(ctx, tx); err != nil {
		return p, err
	}
	add := func(id, label string, required, done bool, note string) {
		p.Requirements = append(p.Requirements, Requirement{id, label, required, done, note})
	}
	add("cpf", "Identificação do responsável (CPF)", true, len(cpf) > 0, "")
	note := ""
	if !rules.RequireEmail && !emailDone {
		note = "A confirmação de e-mail ainda não é exigida."
	}
	add("email", "E-mail confirmado", rules.RequireEmail, emailDone, note)
	note = ""
	if !rules.RequirePhone && !phoneDone {
		note = "A confirmação de celular ainda não está disponível."
	}
	add("phone", "Celular confirmado", rules.RequirePhone, phoneDone, note)
	if p.Kind == "PJ" {
		done, note := p.CNPJ != "", ""
		switch {
		case p.Company == nil:
			note = "Ainda não conseguimos consultar o cadastro. O pedido de publicação passa por análise."
		case slices.Contains(irregular, p.Company.Status):
			note = "O cadastro consta como " + p.Company.Status + ". O pedido de publicação passa por análise."
		}
		add("company", "CNPJ informado", true, done, note)
	}

	var waiting bool
	if err = db.AsPlatform(ctx, tx, func() error {
		return tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM trust_case WHERE tenant_id = `+thisShop+`
			AND kind = 'PUBLICATION' AND status NOT IN ('RESOLVED', 'DISMISSED'))`).Scan(&waiting)
	}); err != nil {
		return p, err
	}
	switch {
	case blocked:
		p.State = Blocked
	case published:
		p.State = Published
	case waiting:
		p.State = InReview
	case slices.ContainsFunc(p.Requirements, func(r Requirement) bool { return r.Required && !r.Done }):
		p.State = Pending
	default:
		p.State = Ready
	}
	return p, nil
}

// Publish is the owner asking for the shop to appear. It publishes at once when nothing asks for a person to look;
// otherwise it opens a case. It is safe to ask twice.
func Publish(ctx context.Context, pool *pgxpool.Pool, vault *verify.Vault, rules Rules, tenantID, userID string) (p Publication, err error) {
	err = db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		// One request at a time for a shop.
		if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('publish' || `+thisShop+`::text))`); err != nil {
			return err
		}
		if p, err = status(ctx, tx, vault, rules, userID); err != nil || p.State == Published || p.State == InReview || p.State == Blocked {
			return err
		}
		if p.State != Ready {
			return ErrIncomplete
		}
		f, err := Collect(ctx, tx, timeNow())
		if err != nil {
			return err
		}
		a := trust.Assess(f.Input)
		if err := keep(ctx, tx, tenantID, a, f); err != nil {
			return err
		}
		var reasons []string
		if p.Kind == "PJ" && p.Company == nil {
			reasons = append(reasons, "cadastro da empresa não consultado")
		}
		if p.Company != nil && slices.Contains(irregular, p.Company.Status) {
			reasons = append(reasons, "cadastro da empresa "+p.Company.Status)
		}
		var sameCompany, samePerson bool
		// The same CNPJ in another shop is expected when the same person answers for both (a second shop, another
		// brand of the same business); from anyone else it asks for a person to look.
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM company_claim me JOIN company_claim o ON o.cnpj = me.cnpj AND o.tenant_id <> me.tenant_id
			  WHERE me.tenant_id = `+thisShop+` AND NOT EXISTS (SELECT 1 FROM membership m
			    WHERE m.tenant_id = o.tenant_id AND m.user_id = $1 AND m.role = 'OWNER' AND m.status = 'ACTIVE')),
			EXISTS (SELECT 1 FROM account_identity me JOIN account_identity o ON o.cpf_mac = me.cpf_mac AND o.user_id <> me.user_id WHERE me.user_id = $1)`,
			userID).Scan(&sameCompany, &samePerson); err != nil {
			return err
		}
		if sameCompany {
			reasons = append(reasons, "CNPJ já usado em outra loja")
		}
		if f.Input.IdentityConflict {
			reasons = append(reasons, "documento ligado a uma loja bloqueada")
		}
		if rules.ScoreBlocks && (a.Band == trust.Review || a.Band == trust.Priority) {
			reasons = append(reasons, "sinais de risco")
		}
		if err := Emit(ctx, tx, tenantID, userID+":"+p.State, PublicationAsked, "panel", map[string]any{"held": len(reasons) > 0}); err != nil {
			return err
		}
		if len(reasons) > 0 {
			p.State = InReview
			return db.AsPlatform(ctx, tx, func() error {
				return OpenCase(ctx, tx, tenantID, "PUBLICATION", "publication", 2, "Publicação aguarda análise", map[string]any{"reasons": reasons, "samePerson": samePerson})
			})
		}
		p.State = Published
		_, err = tx.Exec(ctx, `UPDATE tenant SET published = true WHERE id = `+thisShop)
		return err
	})
	return p, err
}

// ErrDocument is a CPF that does not check.
var ErrDocument = errors.New("safety: not a valid CPF")

// SaveCPF keeps the owner's CPF, encrypted. digits are already validated.
func SaveCPF(ctx context.Context, pool *pgxpool.Pool, vault *verify.Vault, userID, digits string) error {
	// Another document, another proof: what was proved for the one before does not carry over.
	_, err := pool.Exec(ctx, `INSERT INTO account_identity AS i (user_id, cpf_cipher, cpf_mac) VALUES ($1, $2, $3)
		ON CONFLICT (user_id) DO UPDATE SET cpf_cipher = excluded.cpf_cipher, cpf_mac = excluded.cpf_mac, updated_at = now(),
		  identity_proved_at = CASE WHEN i.cpf_mac = excluded.cpf_mac THEN i.identity_proved_at END`,
		userID, vault.Seal(digits, userID), vault.Mark("cpf", digits))
	return err
}
