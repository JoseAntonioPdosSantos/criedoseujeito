package sessions

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"go.mau.fi/whatsmeow/types"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/testdb"
	"criedoseujeito/api/internal/whatsapp"
)

// A number answers for a shop or for the platform, never both, and the platform has one (decision 0060).
func TestANumberAnswersInOnePlace(t *testing.T) {
	d := testdb.New(t)
	ctx := context.Background()
	pool, err := db.Open(ctx, d.App)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	admin, err := pgx.Connect(ctx, d.Admin)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close(ctx)
	var shop string
	if err := admin.QueryRow(ctx, `INSERT INTO tenant (slug, display_name) VALUES ('loja', 'Loja') RETURNING id::text`).Scan(&shop); err != nil {
		t.Fatal(err)
	}
	add := func(tenantID, number string) error {
		return record(ctx, pool, tenantID, uuid.NewString(), "", types.NewJID(number, types.DefaultUserServer), time.Now())
	}
	if err := add(shop, "5581911110001"); err != nil {
		t.Fatal(err)
	}
	if err := add(whatsapp.PlatformID, "5581911110002"); err != nil {
		t.Fatal(err)
	}
	if err := add(shop, "5581911110002"); !errors.Is(err, errNumberTaken) {
		t.Errorf("the platform's number for a shop: %v", err)
	}
	if err := add(whatsapp.PlatformID, "5581911110001"); !errors.Is(err, errNumberTaken) {
		t.Errorf("a shop's number for the platform: %v", err)
	}
	if err := add(whatsapp.PlatformID, "5581911110004"); err == nil {
		t.Error("the platform has two numbers")
	}
}
