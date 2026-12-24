package org

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// What the platform's staff reads and decides. The functions take a transaction with the platform's role; the caller
// checks the role of the administrator.

// MaskEmail keeps enough of an address to tell two apart.
func MaskEmail(email string) string {
	name, domain, ok := strings.Cut(email, "@")
	if !ok || name == "" {
		return "•••"
	}
	r, _ := utf8.DecodeRuneInString(name)
	return string(r) + "•••@" + domain
}

// MaskCNPJ keeps the root and hides the rest.
func MaskCNPJ(cnpj string) string {
	if len(cnpj) != 14 {
		return "•••"
	}
	return cnpj[:2] + "." + cnpj[2:5] + "." + cnpj[5:8] + "/••••-••"
}

// PersonLine is a person found.
type PersonLine struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"` // masked
	Shops int    `json:"shops"` // that they answer for
}

// Search finds people by name, e-mail, CNPJ of an establishment, shop or company or network name.
func Search(ctx context.Context, tx pgx.Tx, q string) ([]PersonLine, error) {
	q = strings.TrimSpace(q)
	digits := strings.ToUpper(strings.NewReplacer(".", "", "/", "", "-", "", " ", "").Replace(q))
	like := "%" + strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(q) + "%"
	rows, err := tx.Query(ctx, `
		SELECT u.id::text, coalesce((SELECT full_name FROM account_identity i WHERE i.user_id = u.id), ''), u.email,
		  (SELECT count(*) FROM membership m WHERE m.user_id = u.id AND m.role = 'OWNER' AND m.status = 'ACTIVE')
		FROM app_user u
		WHERE $1 = '' OR lower(u.email) = lower($1)
		  OR EXISTS (SELECT 1 FROM account_identity i WHERE i.user_id = u.id AND i.full_name ILIKE $2)
		  OR EXISTS (SELECT 1 FROM membership m JOIN tenant t ON t.id = m.tenant_id WHERE m.user_id = u.id AND (t.display_name ILIKE $2 OR t.slug ILIKE $2))
		  OR EXISTS (SELECT 1 FROM company_member k JOIN company c ON c.id = k.company_id WHERE k.user_id = u.id AND (c.name ILIKE $2
		       OR EXISTS (SELECT 1 FROM company_establishment e WHERE e.company_id = c.id AND e.cnpj = $3)
		       OR EXISTS (SELECT 1 FROM franchise_network n WHERE n.company_id = c.id AND n.name ILIKE $2)))
		ORDER BY u.created_at DESC LIMIT 30`, q, like, digits)
	if err != nil {
		return nil, err
	}
	out := []PersonLine{}
	var p PersonLine
	_, err = pgx.ForEachRow(rows, []any{&p.ID, &p.Name, &p.Email, &p.Shops}, func() error {
		p.Email = MaskEmail(p.Email)
		out = append(out, p)
		p = PersonLine{}
		return nil
	})
	return out, err
}

// MapShop is a shop in the map of a person.
type MapShop struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Role    string `json:"role,omitempty"`
	Status  string `json:"membership,omitempty"`
	Blocked bool   `json:"blocked"`
	Proved  bool   `json:"identityProved"`
	Cases   int    `json:"openCases"`
}

// MapCompany is a company of the person, with its establishments and shops.
type MapCompany struct {
	ID             string    `json:"id"`
	Name           string    `json:"name"`
	Kind           string    `json:"kind"`
	Role           string    `json:"role,omitempty"`
	Represented    bool      `json:"representationProved"`
	Establishments []string  `json:"establishments"` // masked
	Networks       []string  `json:"networks"`
	Shops          []MapShop `json:"shops"`
	Statement      Statement `json:"statement"`
}

// PersonMap is a person and everything they are tied to, with the evidence of each tie.
type PersonMap struct {
	PersonLine
	EmailVerified bool           `json:"emailVerified"`
	PhoneVerified bool           `json:"phoneVerified"`
	CPFGiven      bool           `json:"cpfGiven"`
	Proved        bool           `json:"identityProved"`
	SameDocument  int            `json:"otherAccountsSameDocument"`
	Quota         Quota          `json:"quota"`
	Tier          string         `json:"tier"`
	Companies     []MapCompany   `json:"companies"`
	Links         []Link         `json:"links"`
	Timeline      []TimelineItem `json:"timeline"`
}

// TimelineItem is an entry of the audit that concerns the person.
type TimelineItem struct {
	At     string `json:"at"`
	Action string `json:"action"`
	Shop   string `json:"shop,omitempty"`
	Reason string `json:"reason,omitempty"`
}

// MapOf reads the map of a person.
func MapOf(ctx context.Context, tx pgx.Tx, userID string) (m PersonMap, err error) {
	var email string
	err = tx.QueryRow(ctx, `SELECT u.id::text, u.email, coalesce(i.full_name, ''), i.email_verified_at IS NOT NULL, i.phone_verified_at IS NOT NULL,
		  i.cpf_mac IS NOT NULL, i.identity_proved_at IS NOT NULL,
		  (SELECT count(*) FROM account_identity o WHERE o.cpf_mac = i.cpf_mac AND o.user_id <> u.id),
		  (SELECT count(*) FROM membership k WHERE k.user_id = u.id AND k.role = 'OWNER' AND k.status = 'ACTIVE')
		FROM app_user u LEFT JOIN account_identity i ON i.user_id = u.id WHERE u.id::text = $1`, userID).
		Scan(&m.ID, &email, &m.Name, &m.EmailVerified, &m.PhoneVerified, &m.CPFGiven, &m.Proved, &m.SameDocument, &m.Shops)
	if errors.Is(err, pgx.ErrNoRows) {
		return m, ErrNotFound
	}
	if err != nil {
		return m, err
	}
	m.Email = MaskEmail(email)
	if m.Quota, err = quota(ctx, tx, userID); err != nil {
		return m, err
	}
	m.Tier = m.Quota.Tier

	rows, err := tx.Query(ctx, `SELECT c.id::text, c.name, c.kind, coalesce(k.role, ''), c.representation_proved_at IS NOT NULL,
		  ARRAY(SELECT e.cnpj FROM company_establishment e WHERE e.company_id = c.id ORDER BY e.cnpj),
		  ARRAY(SELECT n.name || ' (' || n.status || ')' FROM franchise_network n WHERE n.company_id = c.id ORDER BY n.created_at)
		FROM company c LEFT JOIN company_member k ON k.company_id = c.id AND k.user_id = $1::uuid AND k.status = 'ACTIVE'
		WHERE k.user_id IS NOT NULL OR EXISTS (SELECT 1 FROM tenant t JOIN membership mm ON mm.tenant_id = t.id WHERE t.company_id = c.id AND mm.user_id = $1::uuid)
		ORDER BY c.created_at`, userID)
	if err != nil {
		return m, err
	}
	m.Companies = []MapCompany{}
	var c MapCompany
	if _, err := pgx.ForEachRow(rows, []any{&c.ID, &c.Name, &c.Kind, &c.Role, &c.Represented, &c.Establishments, &c.Networks}, func() error {
		for i := range c.Establishments {
			c.Establishments[i] = MaskCNPJ(c.Establishments[i])
		}
		m.Companies = append(m.Companies, c)
		c = MapCompany{}
		return nil
	}); err != nil {
		return m, err
	}
	for i := range m.Companies {
		rows, err := tx.Query(ctx, `SELECT t.id::text, trim(t.display_name || ' ' || t.unit_label), coalesce(mm.role, ''), coalesce(mm.status, ''),
			  t.blocked, t.identity_proved_at IS NOT NULL,
			  (SELECT count(*) FROM trust_case x WHERE x.tenant_id = t.id AND x.status NOT IN ('RESOLVED', 'DISMISSED'))
			FROM tenant t LEFT JOIN membership mm ON mm.tenant_id = t.id AND mm.user_id = $2::uuid
			WHERE t.company_id::text = $1 ORDER BY t.created_at`, m.Companies[i].ID, userID)
		if err != nil {
			return m, err
		}
		m.Companies[i].Shops = []MapShop{}
		var s MapShop
		if _, err := pgx.ForEachRow(rows, []any{&s.ID, &s.Name, &s.Role, &s.Status, &s.Blocked, &s.Proved, &s.Cases}, func() error {
			m.Companies[i].Shops = append(m.Companies[i].Shops, s)
			return nil
		}); err != nil {
			return m, err
		}
		if m.Companies[i].Statement, err = statement(ctx, tx, m.Companies[i].ID); err != nil {
			return m, err
		}
	}

	rows, err = tx.Query(ctx, `SELECT l.id::text, n.name, c.name, trim(t.display_name || ' ' || t.unit_label), t.id::text,
		  to_char(l.created_at AT TIME ZONE 'UTC', `+iso+`)
		FROM franchise_link l JOIN franchise_network n ON n.id = l.network_id JOIN company c ON c.id = n.company_id
		JOIN tenant t ON t.id = l.tenant_id JOIN membership mm ON mm.tenant_id = t.id
		WHERE mm.user_id::text = $1 AND mm.role = 'OWNER' AND mm.status = 'ACTIVE' AND l.status = 'ACTIVE' ORDER BY l.created_at`, userID)
	if err != nil {
		return m, err
	}
	m.Links = []Link{}
	var l Link
	if _, err := pgx.ForEachRow(rows, []any{&l.ID, &l.Network, &l.Franchisor, &l.Shop, &l.ShopID, &l.Since}, func() error { m.Links = append(m.Links, l); return nil }); err != nil {
		return m, err
	}

	rows, err = tx.Query(ctx, `SELECT to_char(a.at AT TIME ZONE 'UTC', `+iso+`), a.action, coalesce(t.display_name, ''), a.reason
		FROM trust_audit a LEFT JOIN tenant t ON t.id = a.tenant_id
		WHERE (a.actor_id::text = $1 OR a.object = $1) AND a.action <> 'person.viewed' ORDER BY a.id DESC LIMIT 50`, userID)
	if err != nil {
		return m, err
	}
	m.Timeline = []TimelineItem{}
	var item TimelineItem
	_, err = pgx.ForEachRow(rows, []any{&item.At, &item.Action, &item.Shop, &item.Reason}, func() error { m.Timeline = append(m.Timeline, item); return nil })
	return m, err
}

// PendingRequest is a request for more shops waiting for a person of the platform.
type PendingRequest struct {
	LimitRequest
	UserID string `json:"userId"`
	Email  string `json:"email"` // masked
	Used   int    `json:"used"`
	Limit  int    `json:"limit"`
}

// Requests lists the requests waiting.
func Requests(ctx context.Context, tx pgx.Tx) ([]PendingRequest, error) {
	rows, err := tx.Query(ctx, `SELECT r.id::text, r.reason, r.status, to_char(r.created_at AT TIME ZONE 'UTC', `+iso+`), u.id::text, u.email
		FROM shop_limit_request r JOIN app_user u ON u.id = r.user_id WHERE r.status = 'PENDING' ORDER BY r.created_at LIMIT 50`)
	if err != nil {
		return nil, err
	}
	out := []PendingRequest{}
	var p PendingRequest
	if _, err := pgx.ForEachRow(rows, []any{&p.ID, &p.Reason, &p.Status, &p.CreatedAt, &p.UserID, &p.Email}, func() error {
		p.Email = MaskEmail(p.Email)
		out = append(out, p)
		return nil
	}); err != nil {
		return nil, err
	}
	for i := range out {
		q, err := quota(ctx, tx, out[i].UserID)
		if err != nil {
			return nil, err
		}
		out[i].Used, out[i].Limit = q.Used, q.Limit
	}
	return out, nil
}

func reasoned(reason string) (string, error) {
	reason = strings.TrimSpace(reason)
	if n := utf8.RuneCountInString(reason); n < 5 || n > 300 {
		return "", problem("reason", "Informe o motivo (5 a 300 letras).")
	}
	return reason, nil
}

// SaveLimits records a new version of the limits.
func SaveLimits(ctx context.Context, tx pgx.Tx, a Actor, l Limits, reason string) error {
	reason, err := reasoned(reason)
	if err != nil {
		return err
	}
	if l.Unverified < 1 || l.Person < l.Unverified || l.Company < l.Person || l.Company > 1000 {
		return problem("limits", "Use números de 1 a 1000, cada nível igual ou maior que o anterior.")
	}
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('org_policy'))`); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO org_policy (kind, version, value, created_by)
		SELECT 'LIMITS', coalesce(max(version), 0) + 1, jsonb_build_object('unverified', $1::int, 'person', $2::int, 'company', $3::int), $4
		FROM org_policy WHERE kind = 'LIMITS'`, l.Unverified, l.Person, l.Company, a.UserID); err != nil {
		return err
	}
	return audit(ctx, tx, a, "", "limits.saved", "", reason, map[string]any{"limits": l})
}

// Grant sets the limit of one person, and answers their request when there is one.
func Grant(ctx context.Context, tx pgx.Tx, a Actor, userID string, max int, reason string) error {
	reason, err := reasoned(reason)
	if err != nil {
		return err
	}
	if max < 0 || max > 1000 {
		return problem("max", "Use um número de 0 a 1000.")
	}
	tag, err := tx.Exec(ctx, `INSERT INTO shop_limit_grant (user_id, max_shops, note, granted_by) SELECT id, $2, $3, $4 FROM app_user WHERE id::text = $1
		ON CONFLICT (user_id) DO UPDATE SET max_shops = excluded.max_shops, note = excluded.note, granted_by = excluded.granted_by, updated_at = now()`,
		userID, max, reason, a.UserID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	if _, err := tx.Exec(ctx, `UPDATE shop_limit_request SET status = 'APPROVED', answer = $2, decided_by = $3, decided_at = now()
		WHERE user_id::text = $1 AND status = 'PENDING'`, userID, reason, a.UserID); err != nil {
		return err
	}
	return audit(ctx, tx, a, "", "limits.granted", userID, reason, map[string]any{"max": max})
}

// Refuse answers a request with no.
func Refuse(ctx context.Context, tx pgx.Tx, a Actor, requestID, reason string) error {
	reason, err := reasoned(reason)
	if err != nil {
		return err
	}
	var userID string
	err = tx.QueryRow(ctx, `UPDATE shop_limit_request SET status = 'REJECTED', answer = $2, decided_by = $3, decided_at = now()
		WHERE id::text = $1 AND status = 'PENDING' RETURNING user_id::text`, requestID, reason, a.UserID).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	return audit(ctx, tx, a, "", "limits.refused", userID, reason, nil)
}

// NetworkLine is a network as the platform's staff sees it.
type NetworkLine struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Company  string `json:"company"`
	Status   string `json:"status"`
	Evidence string `json:"evidence"`
	Answer   string `json:"answer,omitempty"`
	Units    int    `json:"units"`
}

// AllNetworks lists the networks, the ones waiting first.
func AllNetworks(ctx context.Context, tx pgx.Tx) ([]NetworkLine, error) {
	rows, err := tx.Query(ctx, `SELECT n.id::text, n.name, c.name, n.status, n.evidence, n.answer,
		  (SELECT count(*) FROM franchise_link l WHERE l.network_id = n.id AND l.status = 'ACTIVE')
		FROM franchise_network n JOIN company c ON c.id = n.company_id ORDER BY n.status <> 'REQUESTED', n.created_at DESC LIMIT 100`)
	if err != nil {
		return nil, err
	}
	out := []NetworkLine{}
	var n NetworkLine
	_, err = pgx.ForEachRow(rows, []any{&n.ID, &n.Name, &n.Company, &n.Status, &n.Evidence, &n.Answer, &n.Units}, func() error { out = append(out, n); return nil })
	return out, err
}

// DecideNetwork validates, refuses or ends a network. Ending it ends its links and invitations; the shops stay as
// they are.
func DecideNetwork(ctx context.Context, tx pgx.Tx, a Actor, id, status, reason string) error {
	reason, err := reasoned(reason)
	if err != nil {
		return err
	}
	from := map[string]string{"ACTIVE": "REQUESTED", "REJECTED": "REQUESTED", "REVOKED": "ACTIVE"}[status]
	if from == "" {
		return problem("status", "Escolha aprovar, recusar ou encerrar.")
	}
	tag, err := tx.Exec(ctx, `UPDATE franchise_network SET status = $2, answer = $3, decided_by = $4, decided_at = now() WHERE id::text = $1 AND status = $5`,
		id, status, reason, a.UserID, from)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	if status == "REVOKED" {
		if _, err := tx.Exec(ctx, `UPDATE franchise_link SET status = 'REVOKED', ended_at = now(), ended_by = $2, end_reason = $3 WHERE network_id::text = $1 AND status = 'ACTIVE'`,
			id, a.UserID, reason); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE invitation SET revoked_at = now() WHERE network_id::text = $1 AND accepted_at IS NULL AND revoked_at IS NULL`, id); err != nil {
			return err
		}
	}
	return audit(ctx, tx, a, "", "network."+strings.ToLower(status), id, reason, nil)
}
