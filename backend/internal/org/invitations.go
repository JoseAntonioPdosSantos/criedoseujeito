package org

import (
	"context"
	"criedoseujeito/api/internal/plans"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/tenant"
)

// The kinds of invitation.
const (
	ToShop    = "SHOP"     // join the team of a shop
	ToCompany = "COMPANY"  // see the shops and the summary of a company
	ToNetwork = "NETWORK"  // put a shop in a franchise network
	ToOwn     = "TRANSFER" // receive the ownership of a shop
)

// How long each invitation is good for.
const (
	InvitationTTL = 7 * 24 * time.Hour
	TransferTTL   = 48 * time.Hour
)

// ErrInvitation is an invitation that never existed, is too old, was used or was taken back.
var ErrInvitation = errors.New("org: the invitation is not valid")

func tokenHash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

// Invite is what is asked to send.
type Invite struct {
	Kind      string `json:"-"`
	ShopID    string `json:"-"`
	CompanyID string `json:"-"`
	NetworkID string `json:"-"`
	Email     string `json:"email"`
	Role      string `json:"role"`
	// Mailed says the system will send it to the e-mail itself: only then it may open a new account.
	Mailed bool `json:"-"`
}

// Sent is a new invitation. Token goes in the link and is nowhere else.
type Sent struct {
	ID, Token, Email, Target, Inviter string
	Expires                           time.Time
}

// Create records an invitation by someone allowed to give it, replacing one still open for the same person and
// place.
func Create(ctx context.Context, pool *pgxpool.Pool, a Actor, in Invite) (out Sent, err error) {
	var field *tenant.FieldError
	if out.Email, err = tenant.CheckEmail(in.Email); errors.As(err, &field) {
		return out, problem("email", field.Message)
	}
	b := make([]byte, 32)
	rand.Read(b)
	out.Token = base64.RawURLEncoding.EncodeToString(b)
	ttl := InvitationTTL
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		switch in.Kind {
		case ToShop, ToOwn:
			ok, err := owns(ctx, tx, a.UserID, in.ShopID)
			if err != nil {
				return err
			}
			if !ok {
				return ErrDenied
			}
			if in.Kind == ToOwn {
				in.Role, ttl = string(identity.RoleOwner), TransferTTL
			} else if in.Role != string(identity.RoleAttendant) && in.Role != string(identity.RoleProduction) {
				return problem("role", "Escolha atendimento ou produção. Para passar a loja a outra pessoa, use a transferência.")
			}
			var already bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM membership m JOIN app_user u ON u.id = m.user_id
				WHERE m.tenant_id::text = $1 AND u.email = $2 AND m.status = 'ACTIVE' AND m.role = 'OWNER')`, in.ShopID, out.Email).Scan(&already); err != nil {
				return err
			}
			if already {
				return problem("email", "Essa pessoa já é responsável por esta loja.")
			}
			if in.Kind == ToShop {
				if err := roomInTeam(ctx, tx, in.ShopID, out.Email); err != nil {
					return err
				}
			}
			if in.Kind == ToOwn {
				if err := transferable(ctx, tx, in.ShopID); err != nil {
					return err
				}
			}
			if err := tx.QueryRow(ctx, `SELECT display_name FROM tenant WHERE id::text = $1`, in.ShopID).Scan(&out.Target); err != nil {
				return err
			}
		case ToCompany:
			role, err := companyRole(ctx, tx, a.UserID, in.CompanyID)
			if err != nil {
				return err
			}
			if role != CompanyOwner {
				return ErrDenied
			}
			in.Role = CompanyManager
			if err := tx.QueryRow(ctx, `SELECT name FROM company WHERE id::text = $1`, in.CompanyID).Scan(&out.Target); err != nil {
				return err
			}
		case ToNetwork:
			status, name, err := ownedNetwork(ctx, tx, a.UserID, in.NetworkID)
			if err != nil {
				return err
			}
			if status != "ACTIVE" {
				return problem("email", "A rede ainda não foi validada pela plataforma.")
			}
			in.Role, out.Target = "", name
		default:
			return ErrNotFound
		}
		if _, err := tx.Exec(ctx, `UPDATE invitation SET revoked_at = now() WHERE kind = $1 AND email = $2
			AND accepted_at IS NULL AND declined_at IS NULL AND revoked_at IS NULL
			AND coalesce(tenant_id::text, '') = $3 AND coalesce(company_id::text, '') = $4 AND coalesce(network_id::text, '') = $5`,
			in.Kind, out.Email, in.ShopID, in.CompanyID, in.NetworkID); err != nil {
			return err
		}
		if err := tx.QueryRow(ctx, `INSERT INTO invitation (token_hash, kind, tenant_id, company_id, network_id, email, role, created_by, expires_at, mailed)
			VALUES ($1, $2, nullif($3, '')::uuid, nullif($4, '')::uuid, nullif($5, '')::uuid, $6, $7, $8, now() + $9::interval, $10)
			RETURNING id::text, expires_at`, tokenHash(out.Token), in.Kind, in.ShopID, in.CompanyID, in.NetworkID, out.Email, in.Role,
			a.UserID, ttl, in.Mailed).Scan(&out.ID, &out.Expires); err != nil {
			return err
		}
		if err := tx.QueryRow(ctx, `SELECT coalesce(nullif((SELECT full_name FROM account_identity WHERE user_id = $1), ''), '')`, a.UserID).Scan(&out.Inviter); err != nil {
			return err
		}
		return audit(ctx, tx, a, in.ShopID, "invitation.created", out.ID, "", map[string]any{"kind": in.Kind, "role": in.Role})
	})
	return out, err
}

// NotMailed records that the message of an invitation could not be sent, so it cannot open a new account.
func NotMailed(ctx context.Context, pool *pgxpool.Pool, id string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `UPDATE invitation SET mailed = false, revoked_at = now() WHERE id::text = $1`, id)
		return err
	})
}

// Invitation is what whoever holds the link may know before answering.
type Invitation struct {
	ID      string `json:"-"`
	Kind    string `json:"kind"`
	Email   string `json:"email"`
	Role    string `json:"role,omitempty"`
	Target  string `json:"target"` // the shop, company or network
	Inviter string `json:"inviter,omitempty"`
	// HasAccount: the e-mail already signs in. CanRegister: the link may create the account.
	HasAccount  bool   `json:"hasAccount"`
	CanRegister bool   `json:"canRegister"`
	ShopID      string `json:"-"`
	CompanyID   string `json:"-"`
	NetworkID   string `json:"-"`
	CreatedBy   string `json:"-"`
	Mailed      bool   `json:"-"`
}

// find reads an open invitation, locked so that it is answered once.
func find(ctx context.Context, tx pgx.Tx, token string) (v Invitation, err error) {
	err = tx.QueryRow(ctx, `SELECT i.id::text, i.kind, i.email, i.role, coalesce(i.tenant_id::text, ''), coalesce(i.company_id::text, ''),
		  coalesce(i.network_id::text, ''), i.created_by::text, i.mailed,
		  coalesce((SELECT display_name FROM tenant WHERE id = i.tenant_id), (SELECT name FROM company WHERE id = i.company_id),
		    (SELECT name FROM franchise_network WHERE id = i.network_id), ''),
		  coalesce((SELECT full_name FROM account_identity WHERE user_id = i.created_by), ''),
		  EXISTS (SELECT 1 FROM app_user u WHERE u.email = i.email)
		FROM invitation i WHERE i.token_hash = $1 AND i.accepted_at IS NULL AND i.declined_at IS NULL AND i.revoked_at IS NULL
		  AND i.expires_at > now() FOR UPDATE OF i`, tokenHash(token)).
		Scan(&v.ID, &v.Kind, &v.Email, &v.Role, &v.ShopID, &v.CompanyID, &v.NetworkID, &v.CreatedBy, &v.Mailed, &v.Target, &v.Inviter, &v.HasAccount)
	if errors.Is(err, pgx.ErrNoRows) {
		return v, ErrInvitation
	}
	v.CanRegister = v.Mailed && !v.HasAccount && (v.Kind == ToShop || v.Kind == ToCompany || v.Kind == ToOwn)
	return v, err
}

// Look reads an invitation without answering it.
func Look(ctx context.Context, pool *pgxpool.Pool, token string) (v Invitation, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		v, err = find(ctx, tx, token)
		return err
	})
	return v, err
}

// Answer is what accepting asks, by kind of invitation.
type Answer struct {
	// ShopID is the shop of the person that joins a network.
	ShopID string `json:"shopId"`
	// CompanyID is the company of the person that receives a shop; empty creates one.
	CompanyID string `json:"companyId"`
}

// Accepted says what changed, for what the server does after.
type Accepted struct {
	Kind   string `json:"kind"`
	ShopID string `json:"shopId,omitempty"`
}

// Accept answers an invitation for the signed-in person it was sent to. Receiving a shop asks the caller to have
// checked their password again.
func Accept(ctx context.Context, pool *pgxpool.Pool, a Actor, token string, answer Answer) (out Accepted, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		v, err := find(ctx, tx, token)
		if err != nil {
			return err
		}
		out, err = accept(ctx, tx, a, v, answer)
		return err
	})
	return out, err
}

// Register creates the account of an invitation the system e-mailed and accepts it: holding the link is the proof of
// the address. hash is of the password chosen.
func Register(ctx context.Context, pool *pgxpool.Pool, token, name, userID, hash, requestID string) (email string, out Accepted, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		v, err := find(ctx, tx, token)
		if err != nil {
			return err
		}
		if !v.CanRegister {
			return ErrInvitation
		}
		email = v.Email
		a := Actor{Email: v.Email, RequestID: requestID}
		if err := tx.QueryRow(ctx, `INSERT INTO app_user (id, email, password_hash) VALUES ($1, $2, $3) RETURNING id::text`, userID, v.Email, hash).Scan(&a.UserID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO account_identity (user_id, full_name, email_verified_at, terms_version, terms_accepted_at)
			VALUES ($1, $2, now(), $3, now())`, a.UserID, name, tenant.TermsVersion); err != nil {
			return err
		}
		out, err = accept(ctx, tx, a, v, Answer{})
		return err
	})
	return email, out, err
}

func accept(ctx context.Context, tx pgx.Tx, a Actor, v Invitation, answer Answer) (out Accepted, err error) {
	// The invitation is of one address: whoever else holds the link gets nothing.
	var mine bool
	if err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM app_user WHERE id = $1 AND email = $2)`, a.UserID, v.Email).Scan(&mine); err != nil {
		return out, err
	}
	if !mine {
		return out, ErrDenied
	}
	out = Accepted{Kind: v.Kind, ShopID: v.ShopID}
	// Whoever invited must still be able to: a person whose access ended leaves no invitation behind.
	var still bool
	switch v.Kind {
	case ToShop, ToOwn:
		still, err = owns(ctx, tx, v.CreatedBy, v.ShopID)
	case ToCompany:
		var role string
		role, err = companyRole(ctx, tx, v.CreatedBy, v.CompanyID)
		still = role == CompanyOwner
	case ToNetwork:
		var status string
		status, _, err = ownedNetwork(ctx, tx, v.CreatedBy, v.NetworkID)
		still = status == "ACTIVE"
	}
	if errors.Is(err, ErrNotFound) {
		err, still = nil, false
	}
	if err != nil {
		return out, err
	}
	if !still {
		return out, ErrInvitation
	}
	switch v.Kind {
	case ToShop:
		if err = roomInTeam(ctx, tx, v.ShopID, v.Email); err != nil {
			return out, err
		}
		// An owner keeps being one: an invitation never takes anything away.
		_, err = tx.Exec(ctx, `INSERT INTO membership (user_id, tenant_id, role) VALUES ($1, $2::uuid, $3)
			ON CONFLICT (user_id, tenant_id) DO UPDATE SET role = excluded.role, status = 'ACTIVE'
			WHERE membership.role <> 'OWNER' OR membership.status <> 'ACTIVE'`, a.UserID, v.ShopID, v.Role)
	case ToCompany:
		_, err = tx.Exec(ctx, `INSERT INTO company_member (company_id, user_id, role) VALUES ($1::uuid, $2, $3)
			ON CONFLICT (company_id, user_id) DO UPDATE SET role = excluded.role, status = 'ACTIVE'
			WHERE company_member.role <> 'OWNER' OR company_member.status <> 'ACTIVE'`, v.CompanyID, a.UserID, v.Role)
	case ToNetwork:
		out.ShopID = answer.ShopID
		err = link(ctx, tx, a, v.NetworkID, answer.ShopID)
	case ToOwn:
		err = transfer(ctx, tx, a, v, answer)
	}
	if err != nil {
		return out, err
	}
	if _, err = tx.Exec(ctx, `UPDATE invitation SET accepted_at = now(), accepted_by = $2 WHERE id::text = $1`, v.ID, a.UserID); err != nil {
		return out, err
	}
	return out, audit(ctx, tx, a, out.ShopID, "invitation.accepted", v.ID, "", map[string]any{"kind": v.Kind, "role": v.Role})
}

// Decline refuses an invitation, by the person it was sent to.
func Decline(ctx context.Context, pool *pgxpool.Pool, a Actor, token string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		v, err := find(ctx, tx, token)
		if err != nil {
			return err
		}
		tag, err := tx.Exec(ctx, `UPDATE invitation SET declined_at = now() WHERE id::text = $1
			AND EXISTS (SELECT 1 FROM app_user u WHERE u.id = $2 AND u.email = invitation.email)`, v.ID, a.UserID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrDenied
		}
		return audit(ctx, tx, a, v.ShopID, "invitation.declined", v.ID, "", nil)
	})
}

// Withdraw takes back an invitation still open, by who may give one for the same place.
func Withdraw(ctx context.Context, pool *pgxpool.Pool, a Actor, id string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		var shop, company, network string
		err := tx.QueryRow(ctx, `SELECT coalesce(tenant_id::text, ''), coalesce(company_id::text, ''), coalesce(network_id::text, '')
			FROM invitation WHERE id::text = $1 AND accepted_at IS NULL AND declined_at IS NULL AND revoked_at IS NULL FOR UPDATE`, id).
			Scan(&shop, &company, &network)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		var allowed bool
		switch {
		case shop != "":
			allowed, err = owns(ctx, tx, a.UserID, shop)
		case company != "":
			var role string
			role, err = companyRole(ctx, tx, a.UserID, company)
			allowed = role == CompanyOwner
		default:
			_, _, err = ownedNetwork(ctx, tx, a.UserID, network)
			allowed = err == nil
		}
		if errors.Is(err, ErrNotFound) {
			err = nil
		}
		if err != nil {
			return err
		}
		if !allowed {
			return ErrNotFound
		}
		if _, err := tx.Exec(ctx, `UPDATE invitation SET revoked_at = now() WHERE id::text = $1`, id); err != nil {
			return err
		}
		return audit(ctx, tx, a, shop, "invitation.revoked", id, "", nil)
	})
}

// transferable refuses to move a shop the platform is looking at: changing hands would leave the block, or the open
// question, behind.
func transferable(ctx context.Context, tx pgx.Tx, shopID string) error {
	var ok bool
	if err := tx.QueryRow(ctx, `SELECT NOT t.blocked AND t.status = 'ATIVA' AND NOT EXISTS (SELECT 1 FROM trust_case c
		  WHERE c.tenant_id = t.id AND c.kind IN ('RISK', 'ACCOUNT_COMPROMISE', 'IDENTITY', 'COMPLAINT') AND c.status NOT IN ('RESOLVED', 'DISMISSED'))
		FROM tenant t WHERE t.id::text = $1`, shopID).Scan(&ok); err != nil {
		return err
	}
	if !ok {
		return problem("email", "Esta loja está em análise ou fora do ar e não pode ser transferida agora. Fale com o suporte.")
	}
	return nil
}

// transfer passes a shop to the person who accepted. The shop, its subscription, orders and history stay; every
// access given before ends, and what identified the previous owner leaves the shop.
func transfer(ctx context.Context, tx pgx.Tx, a Actor, v Invitation, answer Answer) error {
	if a.UserID == v.CreatedBy {
		return problem("email", "A loja já é sua.")
	}
	// Asked again on acceptance: a shop taken down after the invitation does not change hands.
	if err := transferable(ctx, tx, v.ShopID); err != nil {
		return err
	}
	if err := lockQuota(ctx, tx, a.UserID); err != nil {
		return err
	}
	q, err := quota(ctx, tx, a.UserID)
	if err != nil {
		return err
	}
	if !q.CanAdd {
		return ErrLimit
	}
	var name, kind, previous string
	if err := tx.QueryRow(ctx, `SELECT display_name, kind, coalesce(company_id::text, '') FROM tenant WHERE id::text = $1 FOR UPDATE`, v.ShopID).
		Scan(&name, &kind, &previous); err != nil {
		return err
	}
	company := answer.CompanyID
	if company != "" {
		var theirs string
		err := tx.QueryRow(ctx, `SELECT c.kind FROM company c JOIN company_member k ON k.company_id = c.id
			WHERE c.id::text = $1 AND k.user_id = $2 AND k.role = 'OWNER' AND k.status = 'ACTIVE'`, company, a.UserID).Scan(&theirs)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		kind = theirs
	} else {
		var full string
		if err := tx.QueryRow(ctx, `SELECT coalesce((SELECT full_name FROM account_identity WHERE user_id = $1), '')`, a.UserID).Scan(&full); err != nil {
			return err
		}
		if full == "" {
			full = name
		}
		kind = ""
		if company, err = tenant.NewCompany(ctx, tx, a.UserID, kind, full, ""); err != nil {
			return err
		}
	}
	for _, step := range []struct {
		sql  string
		args []any
	}{
		{`INSERT INTO membership (user_id, tenant_id, role) VALUES ($1, $2::uuid, 'OWNER')
			ON CONFLICT (user_id, tenant_id) DO UPDATE SET role = 'OWNER', status = 'ACTIVE'`, []any{a.UserID, v.ShopID}},
		{`UPDATE membership SET status = 'REVOKED' WHERE tenant_id::text = $1 AND user_id <> $2`, []any{v.ShopID, a.UserID}},
		{`DELETE FROM mcp_token WHERE tenant_id::text = $1 AND user_id <> $2`, []any{v.ShopID, a.UserID}},
		{`UPDATE tenant SET company_id = $2::uuid, kind = $3, representation_proved_at = NULL,
			identity_proved_at = (SELECT identity_proved_at FROM account_identity WHERE user_id = $4) WHERE id::text = $1`, []any{v.ShopID, company, kind, a.UserID}},
		{`DELETE FROM company_claim WHERE tenant_id::text = $1`, []any{v.ShopID}},
		// The key of the external agent ends with the transfer itself, not after it.
		{`UPDATE import_key SET revoked_at = now() WHERE tenant_id::text = $1 AND revoked_at IS NULL`, []any{v.ShopID}},
		{`UPDATE invitation SET revoked_at = now() WHERE tenant_id::text = $1 AND id::text <> $2 AND accepted_at IS NULL AND revoked_at IS NULL`, []any{v.ShopID, v.ID}},
		{`UPDATE franchise_link SET status = 'REVOKED', ended_at = now(), ended_by = $2, end_reason = 'Mudou o responsável pela loja'
			WHERE tenant_id::text = $1 AND status = 'ACTIVE'`, []any{v.ShopID, a.UserID}},
	} {
		if _, err := tx.Exec(ctx, step.sql, step.args...); err != nil {
			return err
		}
	}
	if err := inShop(ctx, tx, v.ShopID); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `UPDATE store_profile SET document = '', legal_name = '', responsible_name = '', contact_email = $2, contact_phone = '',
		  whatsapp_e164 = NULL, instagram_username = NULL, instagram_enabled = false, address_zip = '', address_street = '',
		  address_number = '', address_complement = '', address_district = '', address_public = false, updated_at = now()
		WHERE tenant_id::text = $1`, v.ShopID, v.Email); err != nil {
		return err
	}
	if err := audit(ctx, tx, a, v.ShopID, "shop.transferred", v.ShopID, "", map[string]any{"from": v.CreatedBy, "to": a.UserID, "previousCompany": previous}); err != nil {
		return err
	}
	return safety.OpenCase(ctx, tx, v.ShopID, "OWNERSHIP", "transfer", 2, "Loja transferida para outra pessoa: conferir o novo responsável", nil)
}

// roomInTeam refuses one person more than the shop's plan allows (decision 0050). Who is already in the team takes
// no new place.
func roomInTeam(ctx context.Context, tx pgx.Tx, shopID, email string) error {
	cur, err := plans.Of(ctx, tx, shopID)
	if err != nil {
		return err
	}
	var others int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM membership m JOIN app_user u ON u.id = m.user_id
		WHERE m.tenant_id::text = $1 AND m.status = 'ACTIVE' AND u.email <> $2`, shopID, email).Scan(&others); err != nil {
		return err
	}
	if plans.Full(cur.Limits.MaxUsers, others) {
		return problem("email", fmt.Sprintf("O plano desta loja permite %d usuário(s), contando quem é responsável.", *cur.Limits.MaxUsers))
	}
	return nil
}
