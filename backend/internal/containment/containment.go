// Package containment holds the switches that take a part of the customer's global identity out at once, for an
// incident (decision 0061). They are on unless turned off: by the variable, by the platform (ferramentas switch,
// for every instance) and also when what is set is not understood or the platform's switch cannot be read. With
// any of them off the shops go on taking orders.
package containment

import (
	"context"
	"os"

	"github.com/jackc/pgx/v5"
)

// The switches, by the name kept in the database.
const (
	Space         = "space"          // what a person sees and does across shops, and the @
	PlatformProof = "platform_proof" // proving the number by a message to the platform
	NumberChange  = "number_change"  // changing the number, and joining accounts with it
)

var variables = map[string]string{
	Space:         "MC_FEATURE_SPACE",
	PlatformProof: "MC_FEATURE_PLATFORM_PROOF",
	NumberChange:  "MC_FEATURE_NUMBER_CHANGE",
}

// Querier is a pool or a transaction.
type Querier interface {
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

// On says whether a switch is on now.
func On(ctx context.Context, q Querier, feature string) bool {
	variable, known := variables[feature]
	if value := os.Getenv(variable); !known || value != "" && value != "on" {
		return false
	}
	var off bool
	err := q.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM platform_switch WHERE feature = $1 AND off)`, feature).Scan(&off)
	return err == nil && !off
}
