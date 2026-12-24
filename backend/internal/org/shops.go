package org

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/tenant"
)

// Shop is a shop as someone who has something to do with it sees it in a list.
type Shop struct {
	ID        string `json:"id"`
	Slug      string `json:"slug"`
	Name      string `json:"name"`
	Unit      string `json:"unit,omitempty"`
	City      string `json:"city,omitempty"`
	Role      string `json:"role,omitempty"` // of the membership; empty when only the company gives sight of it
	Status    string `json:"status"`
	Open      bool   `json:"open"` // the person may work on it
	Published bool   `json:"published"`
	Blocked   bool   `json:"blocked"`
	CompanyID string `json:"companyId,omitempty"`
	Company   string `json:"company,omitempty"`
	Network   string `json:"network,omitempty"` // the franchise network it belongs to
}

// Company groups the shops a person sees of one operator.
type Company struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Kind string `json:"kind"`
	Role string `json:"role,omitempty"` // of the person in the company; empty when they only work at one of its shops
	// Establishments are the CNPJs, only for who answers for the company.
	Establishments []string `json:"establishments,omitempty"`
}

// Contexts is everything a signed-in person can work on or see.
type Contexts struct {
	Shops     []Shop    `json:"shops"`
	Companies []Company `json:"companies"`
	Quota     Quota     `json:"quota"`
	// Networks says whether franchise networks concern this person at all: the screens show nothing otherwise.
	Networks bool `json:"networks"`
}

// Seen lists the shops and companies of a person: the shops they are members of, and the other shops of the
// companies they answer for.
func Seen(ctx context.Context, pool *pgxpool.Pool, userID string) (out Contexts, err error) {
	out = Contexts{Shops: []Shop{}, Companies: []Company{}}
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT t.id::text, t.slug, t.display_name, t.unit_label, coalesce(m.role, ''), t.status,
			  coalesce(m.role, '') <> '' AND `+openStatus+`, t.published, t.blocked,
			  coalesce(c.id::text, ''), coalesce(c.name, ''),
			  coalesce((SELECT n.name FROM franchise_link l JOIN franchise_network n ON n.id = l.network_id
			    WHERE l.tenant_id = t.id AND l.status = 'ACTIVE' AND n.status = 'ACTIVE' ORDER BY l.created_at LIMIT 1), '')
			FROM tenant t
			LEFT JOIN company c ON c.id = t.company_id
			LEFT JOIN membership m ON m.tenant_id = t.id AND m.user_id = $1 AND m.status = 'ACTIVE'
			WHERE m.user_id IS NOT NULL OR EXISTS (SELECT 1 FROM company_member k WHERE k.company_id = t.company_id AND k.user_id = $1 AND k.status = 'ACTIVE')
			ORDER BY lower(coalesce(c.name, '')), c.id, lower(t.display_name), lower(t.unit_label), t.created_at`, userID)
		if err != nil {
			return err
		}
		var s Shop
		if _, err := pgx.ForEachRow(rows, []any{&s.ID, &s.Slug, &s.Name, &s.Unit, &s.Role, &s.Status, &s.Open, &s.Published,
			&s.Blocked, &s.CompanyID, &s.Company, &s.Network}, func() error { out.Shops = append(out.Shops, s); return nil }); err != nil {
			return err
		}
		rows, err = tx.Query(ctx, `
			SELECT c.id::text, c.name, c.kind, coalesce(k.role, ''),
			  CASE WHEN k.role = 'OWNER' THEN ARRAY(SELECT e.cnpj FROM company_establishment e WHERE e.company_id = c.id ORDER BY e.cnpj) ELSE '{}' END
			FROM company c LEFT JOIN company_member k ON k.company_id = c.id AND k.user_id = $1 AND k.status = 'ACTIVE'
			WHERE k.user_id IS NOT NULL OR EXISTS (SELECT 1 FROM tenant t JOIN membership m ON m.tenant_id = t.id
			  WHERE t.company_id = c.id AND m.user_id = $1 AND m.status = 'ACTIVE')
			ORDER BY lower(c.name), c.id`, userID)
		if err != nil {
			return err
		}
		var c Company
		if _, err := pgx.ForEachRow(rows, []any{&c.ID, &c.Name, &c.Kind, &c.Role, &c.Establishments}, func() error {
			out.Companies = append(out.Companies, c)
			return nil
		}); err != nil {
			return err
		}
		// The city is each shop's own data, read in its context.
		for i := range out.Shops {
			if err := inShop(ctx, tx, out.Shops[i].ID); err != nil {
				return err
			}
			err := tx.QueryRow(ctx, `SELECT coalesce(city, '') FROM store_profile WHERE tenant_id = $1`, out.Shops[i].ID).Scan(&out.Shops[i].City)
			if err != nil && !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
		}
		if err := tx.QueryRow(ctx, `SELECT EXISTS (
			  SELECT 1 FROM franchise_network n JOIN company_member k ON k.company_id = n.company_id WHERE k.user_id = $1 AND k.status = 'ACTIVE' AND k.role = 'OWNER'
			  UNION ALL
			  SELECT 1 FROM franchise_link l JOIN membership m ON m.tenant_id = l.tenant_id WHERE m.user_id = $1 AND m.status = 'ACTIVE' AND m.role = 'OWNER')`,
			userID).Scan(&out.Networks); err != nil {
			return err
		}
		out.Quota, err = quota(ctx, tx, userID)
		return err
	})
	return out, err
}

// Offer is the plan a new shop starts on, as it is configured: nothing is charged when it is opened.
type Offer struct {
	Plan       string `json:"plan"`
	PriceCents int64  `json:"priceCents"`
	TrialDays  int    `json:"trialDays"`
}

// CurrentOffer reads it.
func CurrentOffer(ctx context.Context, pool *pgxpool.Pool) (o Offer, err error) {
	version, err := plans.DefaultVersion(ctx, pool)
	if err != nil {
		return o, err
	}
	err = pool.QueryRow(ctx, `SELECT p.name, p.price_cents, (SELECT (value->>'trialDays')::int FROM platform_default WHERE key = 'shop')
		FROM plan_version p WHERE p.id = $1::uuid`, version).Scan(&o.Plan, &o.PriceCents, &o.TrialDays)
	return o, err
}

// NewShop is a shop asked for by someone who is already signed in.
type NewShop struct {
	// Key makes a repeated request give the shop of the first one.
	Key string `json:"key"`
	// CompanyID is a company the person answers for; empty means another one, described below.
	CompanyID string `json:"companyId"`
	Kind      string `json:"kind"` // PF or PJ, when the company is new or has none yet
	CNPJ      string `json:"cnpj"` // of the establishment; a new CNPJ of the same company is a branch
	ShopName  string `json:"shopName"`
	Slug      string `json:"slug"` // the address wanted; empty takes a free one from the name
	Unit      string `json:"unit"`
	// LegalName is what the public register answered for the CNPJ, never what was typed.
	LegalName string `json:"-"`
	// Unpublished keeps it private until its owner asks to publish.
	Unpublished bool `json:"-"`
}

// Check tidies and validates what was typed.
func (in *NewShop) Check() error {
	var field *tenant.FieldError
	var err error
	if in.ShopName, err = tenant.CheckShopName(in.ShopName); errors.As(err, &field) {
		return problem(field.Field, field.Message)
	}
	in.Unit = strings.Join(strings.Fields(in.Unit), " ")
	if utf8.RuneCountInString(in.Unit) > 60 {
		return problem("unit", "Use até 60 letras para identificar a unidade.")
	}
	if len(in.Key) < 8 || len(in.Key) > 64 {
		return problem("key", "Recarregue a página e tente de novo.")
	}
	if in.Slug = strings.TrimSpace(in.Slug); in.Slug != "" && !tenant.ValidSlug(in.Slug) {
		return problem("slug", "Use letras minúsculas, números e hífens. Alguns endereços são reservados.")
	}
	if in.Kind != "" && in.Kind != "PF" && in.Kind != "PJ" {
		return problem("kind", "Escolha pessoa física ou jurídica.")
	}
	if in.CNPJ != "" {
		doc, err := tenant.NormalizeDocument(in.CNPJ)
		if err != nil || len(doc) != 14 {
			return problem("cnpj", "Confira o CNPJ: ele tem 14 posições e os dois últimos números conferem os demais.")
		}
		in.CNPJ = doc
	}
	return nil
}

// Created is the shop asked for.
type Created struct {
	ID   string `json:"id"`
	Slug string `json:"slug"`
	// New is false when an earlier request with the same key had already opened it.
	New  bool   `json:"-"`
	CNPJ string `json:"-"`
	Kind string `json:"-"`
}

// errSlugTaken ends a try at an address so that the next one can be made in a new transaction.
var errSlugTaken = errors.New("org: address taken")

// AddShop opens another shop for an account that exists: the shop, the membership of its owner, the company when it
// is another one, the trial subscription and the defaults, all or nothing. The limit of shops is checked under a lock
// of the person, so that two requests at once cannot both take the last place.
func AddShop(ctx context.Context, pool *pgxpool.Pool, a Actor, in NewShop) (Created, error) {
	if err := in.Check(); err != nil {
		return Created{}, err
	}
	planVersion, err := plans.DefaultVersion(ctx, pool)
	if err != nil {
		return Created{}, err
	}
	base := tenant.SlugFor(in.ShopName)
	for attempt := 0; attempt < 8; attempt++ {
		slug := in.Slug
		if slug == "" {
			slug = tenant.NthSlug(base, attempt)
		}
		var out Created
		err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) (err error) {
			out, err = addShop(ctx, tx, a, in, slug, planVersion)
			return err
		})
		switch {
		case errors.Is(err, errSlugTaken) && in.Slug != "":
			return Created{}, problem("slug", "Este endereço já está em uso. Escolha outro.")
		case errors.Is(err, errSlugTaken):
			continue
		}
		return out, err
	}
	return Created{}, errors.New("org: no free address for the shop")
}

func addShop(ctx context.Context, tx pgx.Tx, a Actor, in NewShop, slug, planVersion string) (out Created, err error) {
	if err = lockQuota(ctx, tx, a.UserID); err != nil {
		return out, err
	}
	err = tx.QueryRow(ctx, `SELECT t.id::text, t.slug FROM shop_creation c JOIN tenant t ON t.id = c.tenant_id WHERE c.user_id = $1 AND c.key = $2`,
		a.UserID, in.Key).Scan(&out.ID, &out.Slug)
	if err == nil || !errors.Is(err, pgx.ErrNoRows) {
		return out, err
	}
	q, err := quota(ctx, tx, a.UserID)
	if err != nil {
		return out, err
	}
	if !q.CanAdd {
		return out, ErrLimit
	}
	companyID, kind, cnpj, err := operator(ctx, tx, a.UserID, &in)
	if err != nil {
		return out, err
	}

	var email, name, phone string
	if err = tx.QueryRow(ctx, `SELECT u.email,
		  coalesce(nullif((SELECT full_name FROM account_identity WHERE user_id = u.id), ''),
		    (SELECT t.owner_name FROM membership m JOIN tenant t ON t.id = m.tenant_id WHERE m.user_id = u.id AND m.role = 'OWNER' AND t.owner_name <> '' ORDER BY m.created_at LIMIT 1), ''),
		  coalesce((SELECT i.phone FROM account_identity i WHERE i.user_id = u.id), '')
		FROM app_user u WHERE u.id = $1`, a.UserID).Scan(&email, &name, &phone); err != nil {
		return out, err
	}
	id, err := tenant.OpenShop(ctx, tx, tenant.Shop{Slug: slug, Name: in.ShopName, OwnerName: name, Email: email, Source: tenant.SourceSelf,
		UserID: a.UserID, CompanyID: companyID, Unit: in.Unit,
		Details: tenant.Details{Kind: kind, CNPJ: cnpj, Phone: phone, LegalName: in.LegalName, Unpublished: in.Unpublished}}, planVersion)
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" && strings.Contains(pg.ConstraintName, "slug") {
		return out, errSlugTaken
	}
	if err != nil {
		return out, err
	}
	// What was proved about the person holds for their new shop; what was proved of a company does not travel here.
	if _, err = tx.Exec(ctx, `UPDATE tenant SET identity_proved_at = (SELECT identity_proved_at FROM account_identity WHERE user_id = $2) WHERE id = $1`,
		id, a.UserID); err != nil {
		return out, err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO shop_creation (user_id, key, tenant_id) VALUES ($1, $2, $3)`, a.UserID, in.Key, id); err != nil {
		return out, err
	}
	if err = audit(ctx, tx, a, id, "shop.created", companyID, "", map[string]any{"kind": kind}); err != nil {
		return out, err
	}
	if err = safety.EmitAsPlatform(ctx, tx, id, "1", safety.ShopSignedUp, "panel", map[string]any{"kind": kind, "additional": true}); err != nil {
		return out, err
	}
	// Another shop by someone who answers for one the platform took down: a person looks before it appears.
	var blocked bool
	if err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM membership m JOIN tenant t ON t.id = m.tenant_id
		WHERE m.user_id = $1 AND m.role = 'OWNER' AND m.status = 'ACTIVE' AND t.blocked)`, a.UserID).Scan(&blocked); err != nil {
		return out, err
	}
	if blocked {
		if err = safety.OpenCase(ctx, tx, id, "IDENTITY", "new-shop", 1, "Loja nova de responsável com outra loja bloqueada", nil); err != nil {
			return out, err
		}
	}
	return Created{ID: id, Slug: slug, New: true, CNPJ: cnpj, Kind: kind}, nil
}

// operator finds or creates the company that will operate the new shop, only among those the person answers for.
func operator(ctx context.Context, tx pgx.Tx, userID string, in *NewShop) (companyID, kind, cnpj string, err error) {
	cnpj = in.CNPJ
	if in.CompanyID == "" {
		switch in.Kind {
		case "PF":
			// A person's own business is one: a second shop of it is the same operator.
			err = tx.QueryRow(ctx, `SELECT c.id::text FROM company c JOIN company_member k ON k.company_id = c.id
				WHERE k.user_id = $1 AND k.role = 'OWNER' AND k.status = 'ACTIVE' AND c.kind = 'PF' ORDER BY c.created_at LIMIT 1`, userID).Scan(&companyID)
			cnpj = ""
		case "PJ":
			if cnpj == "" {
				return "", "", "", problem("cnpj", "Informe o CNPJ da empresa.")
			}
			// Their own company of this CNPJ, or of its root, is reused. Nobody else's is looked at: typing a number
			// never gives access to what others registered.
			err = tx.QueryRow(ctx, `SELECT c.id::text FROM company c JOIN company_member k ON k.company_id = c.id
				WHERE k.user_id = $1 AND k.role = 'OWNER' AND k.status = 'ACTIVE' AND c.kind = 'PJ'
				  AND (c.root_cnpj = left($2, 8) OR EXISTS (SELECT 1 FROM company_establishment e WHERE e.company_id = c.id AND e.cnpj = $2))
				ORDER BY c.created_at LIMIT 1`, userID, cnpj).Scan(&companyID)
		default:
			return "", "", "", problem("kind", "Escolha se a empresa é de pessoa física ou jurídica.")
		}
		if errors.Is(err, pgx.ErrNoRows) {
			name := in.LegalName
			if in.Kind == "PF" {
				err = tx.QueryRow(ctx, `SELECT coalesce(nullif((SELECT full_name FROM account_identity WHERE user_id = $1), ''), $2)`, userID, in.ShopName).Scan(&name)
				if err != nil {
					return "", "", "", err
				}
			} else if name == "" {
				name = in.ShopName
			}
			companyID, err = tenant.NewCompany(ctx, tx, userID, in.Kind, name, cnpj)
		}
		return companyID, in.Kind, cnpj, err
	}

	var role, root string
	err = tx.QueryRow(ctx, `SELECT k.role, c.kind, c.root_cnpj FROM company c JOIN company_member k ON k.company_id = c.id
		WHERE c.id::text = $1 AND k.user_id = $2 AND k.status = 'ACTIVE' FOR UPDATE OF c`, in.CompanyID, userID).Scan(&role, &kind, &root)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", "", ErrNotFound
	}
	if err != nil {
		return "", "", "", err
	}
	if role != CompanyOwner {
		return "", "", "", ErrDenied
	}
	if kind == "" { // a company from before the kind was asked
		if in.Kind == "" {
			return "", "", "", problem("kind", "Informe se a empresa é de pessoa física ou jurídica.")
		}
		kind = in.Kind
		if _, err = tx.Exec(ctx, `UPDATE company SET kind = $2 WHERE id::text = $1`, in.CompanyID, kind); err != nil {
			return "", "", "", err
		}
	}
	if kind == "PF" {
		return in.CompanyID, kind, "", nil
	}
	if cnpj == "" {
		var list []string
		if err = tx.QueryRow(ctx, `SELECT ARRAY(SELECT cnpj FROM company_establishment WHERE company_id::text = $1 ORDER BY cnpj)`, in.CompanyID).Scan(&list); err != nil {
			return "", "", "", err
		}
		if len(list) != 1 {
			return "", "", "", problem("cnpj", "Informe o CNPJ do estabelecimento desta loja.")
		}
		return in.CompanyID, kind, list[0], nil
	}
	if root != "" && cnpj[:8] != root {
		return "", "", "", problem("cnpj", "Esse CNPJ é de outra empresa. Use “Cadastrar outra empresa”.")
	}
	if root == "" {
		if _, err = tx.Exec(ctx, `UPDATE company SET root_cnpj = $2 WHERE id::text = $1`, in.CompanyID, cnpj[:8]); err != nil {
			return "", "", "", err
		}
	}
	return in.CompanyID, kind, cnpj, nil
}

// AskForMore records a request for more shops, one at a time.
func AskForMore(ctx context.Context, pool *pgxpool.Pool, a Actor, reason string) error {
	reason = strings.TrimSpace(reason)
	if n := utf8.RuneCountInString(reason); n < 5 || n > 500 {
		return problem("reason", "Conte em poucas palavras por que precisa de mais lojas (5 a 500 letras).")
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `INSERT INTO shop_limit_request (user_id, reason) VALUES ($1, $2)
			ON CONFLICT (user_id) WHERE status = 'PENDING' DO NOTHING`, a.UserID, reason)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return problem("reason", "Você já tem um pedido em análise.")
		}
		return audit(ctx, tx, a, "", "shops.requested", a.UserID, "", nil)
	})
}

// Rename changes the name of a company, by who answers for it.
func Rename(ctx context.Context, pool *pgxpool.Pool, a Actor, companyID, name string) error {
	name = strings.Join(strings.Fields(name), " ")
	if n := utf8.RuneCountInString(name); n < 2 || n > 120 {
		return problem("name", "Informe o nome da empresa (2 a 120 letras).")
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		role, err := companyRole(ctx, tx, a.UserID, companyID)
		if err != nil {
			return err
		}
		if role != CompanyOwner {
			return ErrDenied
		}
		var network bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM franchise_network WHERE company_id::text = $1 AND status IN ('REQUESTED', 'ACTIVE'))`, companyID).Scan(&network); err != nil {
			return err
		}
		if network {
			return problem("name", "Esta empresa tem uma rede de franquias analisada com este nome. Para mudá-lo, fale com o suporte.")
		}
		if _, err := tx.Exec(ctx, `UPDATE company SET name = $2 WHERE id::text = $1`, companyID, name); err != nil {
			return err
		}
		return audit(ctx, tx, a, "", "company.renamed", companyID, "", nil)
	})
}
