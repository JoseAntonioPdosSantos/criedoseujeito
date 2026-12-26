package org

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/shoplife"
)

// Unit is a shop of a network, with only what the network may know of it: nothing of its orders, customers, costs,
// money or people.
type Unit struct {
	LinkID   string `json:"linkId"`
	Shop     string `json:"shop"`
	Unit     string `json:"unit,omitempty"`
	City     string `json:"city,omitempty"`
	Operator string `json:"operator"` // the company that runs it
	Slug     string `json:"slug"`     // the public address, only of a shop that is open to the public
	Since    string `json:"since"`
}

// Network is a franchise network, for who owns the brand.
type Network struct {
	ID      string    `json:"id"`
	Name    string    `json:"name"`
	Company string    `json:"company"`
	Status  string    `json:"status"`
	Answer  string    `json:"answer,omitempty"`
	Units   []Unit    `json:"units"`
	Invited []Pending `json:"invited"`
}

// Membership of a shop in a network, for who answers for the shop.
type Link struct {
	ID         string `json:"linkId"`
	Network    string `json:"network"`
	Franchisor string `json:"franchisor"`
	Shop       string `json:"shop"`
	ShopID     string `json:"shopId"`
	Since      string `json:"since"`
}

// Networks is what concerns a person about franchises.
type Networks struct {
	Owned []Network `json:"owned"`
	Links []Link    `json:"links"`
}

// ownedNetwork checks that the person answers for the company that owns the network.
func ownedNetwork(ctx context.Context, tx pgx.Tx, userID, networkID string) (status, name string, err error) {
	err = tx.QueryRow(ctx, `SELECT n.status, n.name FROM franchise_network n JOIN company_member k ON k.company_id = n.company_id
		WHERE n.id::text = $1 AND k.user_id = $2 AND k.role = 'OWNER' AND k.status = 'ACTIVE'`, networkID, userID).Scan(&status, &name)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", ErrNotFound
	}
	return status, name, err
}

// units reads the shops linked to a network.
func units(ctx context.Context, tx pgx.Tx, networkID string) ([]Unit, error) {
	rows, err := tx.Query(ctx, `SELECT l.id::text, t.display_name, t.unit_label, t.id::text, coalesce(c.name, ''),
		  CASE WHEN `+shoplife.Visible+` THEN t.slug ELSE '' END, to_char(l.created_at AT TIME ZONE 'UTC', `+iso+`)
		FROM franchise_link l JOIN tenant t ON t.id = l.tenant_id LEFT JOIN company c ON c.id = t.company_id
		WHERE l.network_id::text = $1 AND l.status = 'ACTIVE' ORDER BY lower(t.display_name), lower(t.unit_label)`, networkID)
	if err != nil {
		return nil, err
	}
	out, shops := []Unit{}, []string{}
	var u Unit
	var shop string
	if _, err := pgx.ForEachRow(rows, []any{&u.LinkID, &u.Shop, &u.Unit, &shop, &u.Operator, &u.Slug, &u.Since}, func() error {
		out, shops = append(out, u), append(shops, shop)
		return nil
	}); err != nil {
		return nil, err
	}
	for i := range out {
		if err := inShop(ctx, tx, shops[i]); err != nil {
			return nil, err
		}
		if err := tx.QueryRow(ctx, `SELECT coalesce(city, '') FROM store_profile WHERE tenant_id::text = $1`, shops[i]).Scan(&out[i].City); err != nil && !errors.Is(err, pgx.ErrNoRows) {
			return nil, err
		}
	}
	return out, nil
}

// ListNetworks reads the networks the person owns and the ones their shops belong to.
func ListNetworks(ctx context.Context, pool *pgxpool.Pool, userID string) (out Networks, err error) {
	out = Networks{Owned: []Network{}, Links: []Link{}}
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT n.id::text, n.name, c.name, n.status, n.answer FROM franchise_network n
			JOIN company c ON c.id = n.company_id JOIN company_member k ON k.company_id = n.company_id
			WHERE k.user_id = $1 AND k.role = 'OWNER' AND k.status = 'ACTIVE' ORDER BY n.created_at`, userID)
		if err != nil {
			return err
		}
		var n Network
		if _, err := pgx.ForEachRow(rows, []any{&n.ID, &n.Name, &n.Company, &n.Status, &n.Answer}, func() error { out.Owned = append(out.Owned, n); return nil }); err != nil {
			return err
		}
		for i := range out.Owned {
			if out.Owned[i].Units, err = units(ctx, tx, out.Owned[i].ID); err != nil {
				return err
			}
			if out.Owned[i].Invited, err = pending(ctx, tx, "network_id", out.Owned[i].ID); err != nil {
				return err
			}
		}
		rows, err = tx.Query(ctx, `SELECT l.id::text, n.name, c.name, trim(t.display_name || ' ' || t.unit_label), t.id::text,
			  to_char(l.created_at AT TIME ZONE 'UTC', `+iso+`)
			FROM franchise_link l JOIN franchise_network n ON n.id = l.network_id JOIN company c ON c.id = n.company_id
			JOIN tenant t ON t.id = l.tenant_id JOIN membership m ON m.tenant_id = t.id
			WHERE m.user_id = $1 AND m.role = 'OWNER' AND m.status = 'ACTIVE' AND l.status = 'ACTIVE' AND n.status = 'ACTIVE'
			ORDER BY lower(n.name), lower(t.display_name)`, userID)
		if err != nil {
			return err
		}
		var l Link
		_, err = pgx.ForEachRow(rows, []any{&l.ID, &l.Network, &l.Franchisor, &l.Shop, &l.ShopID, &l.Since}, func() error { out.Links = append(out.Links, l); return nil })
		return err
	})
	return out, err
}

// RequestNetwork asks the platform to recognize a network of a company. Nothing is shown as verified before that.
func RequestNetwork(ctx context.Context, pool *pgxpool.Pool, a Actor, companyID, name, evidence string) error {
	name, evidence = strings.Join(strings.Fields(name), " "), strings.TrimSpace(evidence)
	if n := utf8.RuneCountInString(name); n < 2 || n > 80 {
		return problem("name", "Informe o nome da rede (2 a 80 letras).")
	}
	if n := utf8.RuneCountInString(evidence); n < 10 || n > 1000 {
		return problem("evidence", "Descreva a marca e como comprovar que ela é sua (10 a 1000 letras).")
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		role, err := companyRole(ctx, tx, a.UserID, companyID)
		if err != nil {
			return err
		}
		if role != CompanyOwner {
			return ErrDenied
		}
		if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('network' || $1))`, companyID); err != nil {
			return err
		}
		var open bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM franchise_network WHERE company_id::text = $1 AND status IN ('REQUESTED', 'ACTIVE'))`, companyID).Scan(&open); err != nil {
			return err
		}
		if open {
			return problem("name", "Esta empresa já tem uma rede pedida ou ativa.")
		}
		if _, err := tx.Exec(ctx, `INSERT INTO franchise_network (company_id, name, evidence, requested_by) VALUES ($1::uuid, $2, $3, $4)`,
			companyID, name, evidence, a.UserID); err != nil {
			return err
		}
		return audit(ctx, tx, a, "", "network.requested", companyID, "", map[string]any{"name": name})
	})
}

// link puts a shop the person answers for in a network. The consent is theirs; the invitation was the network's.
func link(ctx context.Context, tx pgx.Tx, a Actor, networkID, shopID string) error {
	ok, err := owns(ctx, tx, a.UserID, shopID)
	if err != nil {
		return err
	}
	if !ok {
		return problem("shopId", "Escolha uma loja pela qual você é responsável.")
	}
	tag, err := tx.Exec(ctx, `INSERT INTO franchise_link (network_id, tenant_id, accepted_by) VALUES ($1::uuid, $2::uuid, $3)
		ON CONFLICT (network_id, tenant_id) WHERE status = 'ACTIVE' DO NOTHING`, networkID, shopID, a.UserID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return problem("shopId", "Essa loja já está nesta rede.")
	}
	return audit(ctx, tx, a, shopID, "network.linked", networkID, "", nil)
}

// AddOwnUnit links a shop of the franchisor itself, which needs no invitation.
func AddOwnUnit(ctx context.Context, pool *pgxpool.Pool, a Actor, networkID, shopID string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		status, _, err := ownedNetwork(ctx, tx, a.UserID, networkID)
		if err != nil {
			return err
		}
		if status != "ACTIVE" {
			return problem("shopId", "A rede ainda não foi validada pela plataforma.")
		}
		return link(ctx, tx, a, networkID, shopID)
	})
}

// Unlink ends a link, by the network or by who answers for the shop. The shop, its address, data and history stay.
func Unlink(ctx context.Context, pool *pgxpool.Pool, a Actor, linkID, reason string) error {
	reason = strings.TrimSpace(reason)
	if utf8.RuneCountInString(reason) > 300 {
		return problem("reason", "Use até 300 letras.")
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		var network, shop string
		err := tx.QueryRow(ctx, `SELECT network_id::text, tenant_id::text FROM franchise_link WHERE id::text = $1 AND status = 'ACTIVE' FOR UPDATE`, linkID).
			Scan(&network, &shop)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		mine, err := owns(ctx, tx, a.UserID, shop)
		if err != nil {
			return err
		}
		if !mine {
			if _, _, err := ownedNetwork(ctx, tx, a.UserID, network); err != nil {
				return err
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE franchise_link SET status = 'REVOKED', ended_at = now(), ended_by = $2, end_reason = $3 WHERE id::text = $1`,
			linkID, a.UserID, reason); err != nil {
			return err
		}
		return audit(ctx, tx, a, shop, "network.unlinked", network, reason, nil)
	})
}
