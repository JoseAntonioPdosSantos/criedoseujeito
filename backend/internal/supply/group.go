package supply

// Joint purchases: the platform opens a lot, each shop says how many packs, and at the closing the minimum was met or
// not. A pledge is an intention: no money, no order and no freight is agreed here. Who sells sees only the sum, and
// only when enough shops are in it that none is singled out.

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
)

// MinShops is how many shops a lot needs before its sum is told.
const MinShops = 3

// Lot is a joint purchase.
type Lot struct {
	ID         string       `json:"lote"`
	SupplierID string       `json:"-"`
	Supplier   string       `json:"fornecedor"`
	Item       string       `json:"insumo"`
	Kind       costing.Kind `json:"medida"`
	PackMilli  int64        `json:"embalagem_milesimos"`
	PriceCents int64        `json:"preco_embalagem_centavos"`
	MinPacks   int          `json:"minimo_de_embalagens"`
	ClosesAt   time.Time    `json:"encerra_em"`
	Pickup     string       `json:"retirada"`
	Terms      string       `json:"termos"`
	Status     string       `json:"situacao"`
	// Of the shop that reads.
	Mine       int    `json:"suas_embalagens"`
	MineStatus string `json:"sua_adesao,omitempty"`
	// Total is nil while fewer than MinShops are in.
	Total *int `json:"total_de_embalagens"`
}

// TermsHash names the text of the terms a shop accepted.
func (l Lot) TermsHash() string {
	sum := sha256.Sum256([]byte(l.Pickup + "\x00" + l.Terms))
	return hex.EncodeToString(sum[:])
}

// NewLot opens one, in the platform's role.
func NewLot(ctx context.Context, pool *pgxpool.Pool, supplierEmail string, l Lot) (id string, err error) {
	if strings.TrimSpace(l.Item) == "" || !validKind(l.Kind) || l.PackMilli < 1 || l.PriceCents < 1 || l.MinPacks < 1 ||
		!l.ClosesAt.After(time.Now()) || strings.TrimSpace(l.Pickup) == "" || strings.TrimSpace(l.Terms) == "" {
		return "", &FieldError{"lot", "Informe item, medida, embalagem, preço, mínimo, encerramento futuro, retirada e termos."}
	}
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, `INSERT INTO group_lot (supplier_id, item, kind, pack_milli, price_cents, min_packs, closes_at, pickup, terms)
			SELECT id, $2, $3, $4, $5, $6, $7, $8, $9 FROM supplier_account WHERE email = lower($1) AND status = 'APPROVED' RETURNING id::text`,
			supplierEmail, l.Item, l.Kind, l.PackMilli, l.PriceCents, l.MinPacks, l.ClosesAt, l.Pickup, l.Terms).Scan(&id)
		if errors.Is(err, pgx.ErrNoRows) {
			err = ErrNotFound
		}
		return err
	})
	return id, err
}

// CancelLot ends one before its closing and releases who joined.
func CancelLot(ctx context.Context, pool *pgxpool.Pool, id string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		return one(tx.Exec(ctx, `UPDATE group_lot SET status = 'CANCELLED' WHERE id::text = $1 AND status = 'OPEN'`, id))
	})
}

const lotColumns = `l.id::text, l.supplier_id::text, s.name, l.item, l.kind, l.pack_milli, l.price_cents, l.min_packs, l.closes_at, l.pickup, l.terms, l.status`

func lots(ctx context.Context, q querier, where string, args ...any) ([]Lot, error) {
	rows, err := q.Query(ctx, `SELECT `+lotColumns+` FROM group_lot l JOIN supplier_account s ON s.id = l.supplier_id WHERE `+where+`
		ORDER BY l.closes_at DESC LIMIT 50`, args...)
	if err != nil {
		return nil, err
	}
	out := []Lot{}
	var l Lot
	_, err = pgx.ForEachRow(rows, []any{&l.ID, &l.SupplierID, &l.Supplier, &l.Item, &l.Kind, &l.PackMilli, &l.PriceCents, &l.MinPacks, &l.ClosesAt, &l.Pickup, &l.Terms, &l.Status},
		func() error { out = append(out, l); return nil })
	return out, err
}

type querier interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
}

// tally is how many shops are in a lot and with how many packs, read as the lot's supplier.
func tally(ctx context.Context, pool *pgxpool.Pool, l Lot) (shops, packs int, err error) {
	err = AsSupplier(ctx, pool, l.SupplierID, func(tx pgx.Tx) error {
		return tx.QueryRow(ctx, `SELECT count(*), coalesce(sum(packs), 0)::int FROM group_pledge WHERE lot_id = $1 AND status = 'ACTIVE'`, l.ID).Scan(&shops, &packs)
	})
	return
}

func withTotals(ctx context.Context, pool *pgxpool.Pool, list []Lot) ([]Lot, error) {
	for i := range list {
		shops, packs, err := tally(ctx, pool, list[i])
		if err != nil {
			return nil, err
		}
		if shops >= MinShops {
			list[i].Total = &packs
		}
	}
	return list, nil
}

// Lots are the ones a shop may see: the open ones and those it joined.
func Lots(ctx context.Context, pool *pgxpool.Pool, tenantID string) ([]Lot, error) {
	var list []Lot
	err := db.ReadTenant(ctx, pool, tenantID, func(tx pgx.Tx) (err error) {
		if list, err = lots(ctx, tx, `l.status = 'OPEN' AND s.status = 'APPROVED' OR EXISTS (SELECT 1 FROM group_pledge p WHERE p.lot_id = l.id)`); err != nil {
			return err
		}
		for i := range list {
			err := tx.QueryRow(ctx, `SELECT packs, status FROM group_pledge WHERE lot_id = $1`, list[i].ID).Scan(&list[i].Mine, &list[i].MineStatus)
			if err != nil && !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return withTotals(ctx, pool, list)
}

// SupplierLots are the supplier's own, with the sum and nothing of any shop.
func SupplierLots(ctx context.Context, pool *pgxpool.Pool, supplierID string) ([]Lot, error) {
	list, err := lots(ctx, pool, `l.supplier_id = $1`, supplierID)
	if err != nil {
		return nil, err
	}
	return withTotals(ctx, pool, list)
}

// Join records or changes the shop's intention, with the terms it read. In the shop's transaction.
func Join(ctx context.Context, tx pgx.Tx, userID, lotID, termsHash string, packs int, now time.Time) error {
	if packs < 1 || packs > 100_000 {
		return &FieldError{"packs", "Informe quantas embalagens."}
	}
	// Joining and closing take the same lock, so a lot is not closed over a pledge half made.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock_shared(hashtextextended('lot:' || $1, 0))`, lotID); err != nil {
		return err
	}
	found, err := lots(ctx, tx, `l.id::text = $1 AND s.status = 'APPROVED'`, lotID)
	if err != nil {
		return err
	}
	switch {
	case len(found) == 0:
		return ErrNotFound
	case found[0].Status != "OPEN" || !found[0].ClosesAt.After(now):
		return ErrState
	case found[0].TermsHash() != termsHash:
		return ErrTerms
	}
	_, err = tx.Exec(ctx, `INSERT INTO group_pledge (tenant_id, lot_id, packs, terms_hash, approved_by, approved_at)
		VALUES (`+thisShop+`, $1, $2, $3, $4, $5)
		ON CONFLICT (tenant_id, lot_id) DO UPDATE SET packs = $2, terms_hash = $3, status = 'ACTIVE', approved_by = $4, approved_at = $5`,
		lotID, packs, termsHash, userID, now)
	return err
}

// Leave withdraws the intention while the lot is open.
func Leave(ctx context.Context, tx pgx.Tx, lotID string, now time.Time) error {
	return one(tx.Exec(ctx, `UPDATE group_pledge p SET status = 'CANCELLED' FROM group_lot l
		WHERE p.lot_id = l.id AND l.id::text = $1 AND l.status = 'OPEN' AND l.closes_at > $2 AND p.status = 'ACTIVE'`, lotID, now))
}

// Close settles the lots whose time came: the minimum was met or not. Each is settled once.
func Close(ctx context.Context, pool *pgxpool.Pool, now time.Time) error {
	due, err := lots(ctx, pool, `l.status = 'OPEN' AND l.closes_at <= $1`, now)
	if err != nil {
		return err
	}
	for _, l := range due {
		if err := AsSupplier(ctx, pool, l.SupplierID, func(tx pgx.Tx) error {
			if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('lot:' || $1, 0))`, l.ID); err != nil {
				return err
			}
			_, err := tx.Exec(ctx, `UPDATE group_lot SET status = CASE WHEN
				(SELECT coalesce(sum(packs), 0) FROM group_pledge WHERE lot_id = group_lot.id AND status = 'ACTIVE') >= min_packs
				THEN 'MET' ELSE 'NOT_MET' END WHERE id::text = $1 AND status = 'OPEN'`, l.ID)
			return err
		}); err != nil {
			return err
		}
	}
	return nil
}

// OpenLots are the lots a shop may join, without the sums. In the shop's transaction.
func OpenLots(ctx context.Context, tx pgx.Tx, now time.Time) ([]Lot, error) {
	return lots(ctx, tx, `l.status = 'OPEN' AND s.status = 'APPROVED' AND l.closes_at > $1`, now)
}
