// Package feature says whether a function of the platform is turned on: its variable, MC_FEATURE_<NAME>=on, less
// what was switched off at once with `ferramentas switch`. Everything here is off unless both allow it.
package feature

import (
	"context"
	"os"
	"strings"

	"github.com/jackc/pgx/v5"
)

// The functions of decisions 0068 to 0072.
const (
	Personal = "personal"
	Protect  = "protect"
	Growth   = "growth"
	RFQ      = "rfq"
	Events   = "events"
)

// Names lists them, in the order of the decisions.
var Names = []string{Personal, Protect, Growth, RFQ, Events}

// The functions of decisions 0073 to 0075, none of them a section of the person's account.
const (
	Supply       = "supply"
	SupplyGroup  = "supply_group"
	Intelligence = "intelligence"
	Connect      = "connect"
)

// Later lists them.
var Later = []string{Supply, SupplyGroup, Intelligence, Connect}

// Env says what the environment asks for.
func Env(name string) bool { return os.Getenv("MC_FEATURE_"+strings.ToUpper(name)) == "on" }

// Querier is a transaction or the pool.
type Querier interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}

// On says whether the function works now. A switch that cannot be read counts as off.
func On(ctx context.Context, q Querier, name string) bool {
	if !Env(name) {
		return false
	}
	var off bool
	err := q.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM platform_switch WHERE feature = $1 AND off)`, name).Scan(&off)
	return err == nil && !off
}
