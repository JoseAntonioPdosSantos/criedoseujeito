package reputation

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/safety"
)

// Review is one opinion. Fields of moderation and contact never leave the server for the public.
type Review struct {
	ID          string     `json:"id"`
	Scope       string     `json:"scope"`
	Origin      string     `json:"origin"`
	Verified    bool       `json:"verified"`
	ProductID   string     `json:"productId,omitempty"`
	ProductName string     `json:"productName,omitempty"`
	Options     []string   `json:"options,omitempty"`
	Rating      int        `json:"rating"`
	Aspects     Aspects    `json:"aspects"`
	Comment     string     `json:"comment"`
	Name        string     `json:"name"`
	Channel     string     `json:"channel,omitempty"`
	Status      string     `json:"status,omitempty"`
	Note        string     `json:"note,omitempty"`
	Reply       string     `json:"reply,omitempty"`
	RepliedAt   *time.Time `json:"repliedAt,omitempty"`
	CreatedAt   time.Time  `json:"createdAt"`
	Reports     int        `json:"reports,omitempty"`
}

// Aspects are optional notes from 1 to 5.
type Aspects struct {
	Quality  int `json:"quality,omitempty"`
	Service  int `json:"service,omitempty"`
	Deadline int `json:"deadline,omitempty"`
}

// Status of a review.
const (
	Pending   = "PENDING"
	Published = "PUBLISHED"
	Hidden    = "HIDDEN"
	Rejected  = "REJECTED"
)

// Text is what a customer writes.
type Text struct {
	Rating  int     `json:"rating"`
	Aspects Aspects `json:"aspects"`
	Comment string  `json:"comment"`
	Name    string  `json:"name"`
}

// A link, an e-mail or a phone number in a comment waits for a person before it is shown.
var suspicious = regexp.MustCompile(`(?i)(https?://|www\.|\S@\S+\.\S|\d[\d .()-]{8,}\d|\.com\b)`)

func (t *Text) check() error {
	t.Comment = strings.TrimSpace(strings.Map(func(r rune) rune {
		if unicode.IsControl(r) && r != '\n' {
			return -1
		}
		return r
	}, t.Comment))
	t.Name = strings.Join(strings.Fields(t.Name), " ")
	if t.Rating < 1 || t.Rating > 5 {
		return &FieldError{"rating", "Escolha de 1 a 5 estrelas."}
	}
	for _, a := range []int{t.Aspects.Quality, t.Aspects.Service, t.Aspects.Deadline} {
		if a < 0 || a > 5 {
			return &FieldError{"aspects", "As notas vão de 1 a 5."}
		}
	}
	if len([]rune(t.Comment)) > 1000 {
		return &FieldError{"comment", "Use até 1000 letras."}
	}
	if n := len([]rune(t.Name)); n < 1 || n > 40 || suspicious.MatchString(t.Name) {
		return &FieldError{"name", "Diga como quer aparecer (até 40 letras, sem telefone ou e-mail)."}
	}
	return nil
}

func (t Text) status() string {
	if suspicious.MatchString(t.Comment) {
		return Pending
	}
	return Published
}

// Item is a product of an order that may be reviewed.
type Item struct {
	Index     int      `json:"index"`
	ProductID string   `json:"productId"`
	Name      string   `json:"name"`
	Options   []string `json:"options"`
}

// Items reads the products of an order from what was kept of it that day.
func Items(ctx context.Context, tx pgx.Tx, orderID string) ([]Item, error) {
	var raw []byte
	if err := tx.QueryRow(ctx, `SELECT snapshot FROM customer_order WHERE id = $1::uuid`, orderID).Scan(&raw); err != nil {
		return nil, err
	}
	var s struct {
		Extras []struct {
			Title   string `json:"title"`
			Details []struct{ Label, Value string }
		} `json:"extras"`
		Lines []struct {
			ProductID string `json:"productId"`
		} `json:"lines"`
	}
	if err := json.Unmarshal(raw, &s); err != nil {
		return nil, err
	}
	out := []Item{}
	for i, e := range s.Extras {
		it := Item{Index: i, Name: clip(e.Title, 120), Options: []string{}}
		if i < len(s.Lines) {
			it.ProductID = s.Lines[i].ProductID
		}
		for _, d := range e.Details {
			if len(it.Options) < 8 {
				it.Options = append(it.Options, clip(d.Label+": "+d.Value, 80))
			}
		}
		out = append(out, it)
	}
	return out, nil
}

func clip(s string, n int) string {
	if r := []rune(s); len(r) > n {
		return string(r[:n])
	}
	return s
}

// OrderReview saves the review of an order (item -1) or of one of its products. It asks for the customer to have
// said the order arrived, well or not. It can be corrected once, within 30 days.
func OrderReview(ctx context.Context, tx pgx.Tx, o Order, item int, text Text) (Review, error) {
	var out Review
	if o.Delivery.Answer != Received && o.Delivery.Answer != Problem {
		return out, ErrNotYet
	}
	if err := text.check(); err != nil {
		return out, err
	}
	scope, product, name, options, position := "SHOP", "", "", []string{}, 0
	if item >= 0 {
		items, err := Items(ctx, tx, o.ID)
		if err != nil {
			return out, err
		}
		if item >= len(items) {
			return out, ErrNotFound
		}
		scope, product, name, options, position = "PRODUCT", items[item].ProductID, items[item].Name, items[item].Options, item
	}
	rawOptions, _ := json.Marshal(options)
	aspects, _ := json.Marshal(text.Aspects)
	// Verified means the confirmation came through a contact of the customer, not only the link.
	verified := o.Delivery.Evidence == ByEmail || o.Delivery.Evidence == ByPhone
	var id string
	err := tx.QueryRow(ctx, `INSERT INTO review AS r (tenant_id, scope, origin, order_id, item, product_id, product_name, options, rating, aspects, comment, display_name, status, verified)
		VALUES ($1, $2, 'ORDER', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
		ON CONFLICT (tenant_id, order_id, scope, item) WHERE origin = 'ORDER'
		DO UPDATE SET rating = excluded.rating, aspects = excluded.aspects, comment = excluded.comment, display_name = excluded.display_name,
		  status = CASE WHEN r.status IN ('HIDDEN', 'REJECTED') THEN r.status ELSE excluded.status END,
		  verified = excluded.verified, edits = r.edits + 1, updated_at = now()
		WHERE r.edits < 1 AND r.created_at > now() - interval '30 days'
		RETURNING id::text`, o.Tenant, scope, o.ID, position, product, name, rawOptions, text.Rating, aspects, text.Comment, text.Name, text.status(), verified).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return out, ErrAnswered
	}
	if err != nil {
		return out, err
	}
	out = Review{ID: id, Scope: scope, Origin: "ORDER", Verified: verified, ProductName: name, Rating: text.Rating, Comment: text.Comment, Name: text.Name, Status: text.status()}
	if err := queue(ctx, tx, o.Tenant, id, text.status()); err != nil {
		return out, err
	}
	return out, safety.Emit(ctx, tx, o.Tenant, id+":"+time.Now().UTC().Format(time.RFC3339Nano), safety.ReviewSent, "customer", map[string]any{"origin": "ORDER"})
}

// Channels a person may say they bought through.
var Channels = []string{"PRESENCIAL", "WHATSAPP", "REDES", "OUTRO"}

// External saves the review of someone who bought outside the platform and confirmed a contact. It is about the
// shop only, is always labelled as such, and one contact gives one every 90 days.
func External(ctx context.Context, tx pgx.Tx, tenantID string, contact []byte, channel string, text Text) (Review, error) {
	var out Review
	if !slices.Contains(Channels, channel) {
		return out, &FieldError{"channel", "Diga por onde você comprou."}
	}
	if err := text.check(); err != nil {
		return out, err
	}
	// One at a time for the same contact, so the limit holds.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext(encode($1, 'hex') || `+thisShop+`::text))`, contact); err != nil {
		return out, err
	}
	var recent bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM review WHERE origin = 'EXTERNAL' AND contact_mac = $1 AND created_at > now() - interval '90 days')`, contact).Scan(&recent); err != nil {
		return out, err
	}
	if recent {
		return out, ErrAnswered
	}
	status := text.status()
	// Many at once wait for a person.
	var today int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM review WHERE origin = 'EXTERNAL' AND created_at > now() - interval '1 day'`).Scan(&today); err != nil {
		return out, err
	}
	if today >= 10 {
		status = Pending
	}
	aspects, _ := json.Marshal(text.Aspects)
	var id string
	err := tx.QueryRow(ctx, `INSERT INTO review (tenant_id, scope, origin, rating, aspects, comment, display_name, channel, contact_mac, status)
		VALUES ($1, 'SHOP', 'EXTERNAL', $2, $3, $4, $5, $6, $7, $8) RETURNING id::text`,
		tenantID, text.Rating, aspects, text.Comment, text.Name, channel, contact, status).Scan(&id)
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" {
		return out, ErrAnswered
	}
	if err != nil {
		return out, err
	}
	out = Review{ID: id, Scope: "SHOP", Origin: "EXTERNAL", Rating: text.Rating, Comment: text.Comment, Name: text.Name, Status: status}
	if err := queue(ctx, tx, tenantID, id, status); err != nil {
		return out, err
	}
	return out, safety.Emit(ctx, tx, tenantID, id, safety.ReviewSent, "public", map[string]any{"origin": "EXTERNAL"})
}

// queue asks for a person to look at a review that is waiting to be shown.
func queue(ctx context.Context, tx pgx.Tx, tenantID, id, status string) error {
	if status != Pending {
		return nil
	}
	return db.AsPlatform(ctx, tx, func() error {
		return safety.OpenCase(ctx, tx, tenantID, "REVIEW", "review:"+id, 3, "Avaliação aguarda moderação", map[string]any{"reviewId": id})
	})
}
