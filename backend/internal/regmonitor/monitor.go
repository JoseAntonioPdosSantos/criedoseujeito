// Package regmonitor notes what changed in official food safety sources, for a curator to look at (readiness round,
// E-V2-12). It never publishes, never interprets and never reaches a shop. It has no client of the network: the only
// source there is reads fixtures from disk. Reading a real source waits for gate G5 and its own authorisation, and
// has to keep the allowlist below on every redirect and refuse addresses that resolve inside the network.
package regmonitor

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/url"
	"os"
	"slices"
	"strings"
	"time"
	"unicode"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
)

const (
	maxBytes = 1 << 20
	maxItems = 200
	// After this many failed runs in a row the source is left alone for a day.
	breakAfter = 3
	breakFor   = 24 * time.Hour
	timeout    = 30 * time.Second
)

// ErrOpen: the source failed too often lately and is not being asked.
var ErrOpen = errors.New("regmonitor: the source failed repeatedly; waiting before trying again")

// Enabled reads MC_FEATURE_GUIDE_MONITOR, off unless "on".
func Enabled() bool { return os.Getenv("MC_FEATURE_GUIDE_MONITOR") == "on" }

// Item is a document as the source shows it.
type Item struct {
	URL   string `json:"url"`
	Title string `json:"title"`
	Body  string `json:"body"`
}

// Source gives the documents of now.
type Source interface {
	Fetch(context.Context) ([]Item, error)
}

// Fixtures reads the *.json files of a folder, each one a list of items.
type Fixtures struct{ FS fs.FS }

func (f Fixtures) Fetch(ctx context.Context) ([]Item, error) {
	names, err := fs.Glob(f.FS, "*.json")
	if err != nil {
		return nil, err
	}
	var out []Item
	for _, name := range names {
		if err := ctx.Err(); err != nil {
			return nil, err
		}
		file, err := f.FS.Open(name)
		if err != nil {
			return nil, err
		}
		raw, err := io.ReadAll(io.LimitReader(file, maxBytes+1))
		file.Close()
		if err != nil {
			return nil, err
		}
		if len(raw) > maxBytes {
			return nil, fmt.Errorf("regmonitor: %s is too large", name)
		}
		var items []Item
		if err := json.Unmarshal(raw, &items); err != nil {
			return nil, fmt.Errorf("regmonitor: %s: %w", name, err)
		}
		out = append(out, items...)
		if len(out) > maxItems {
			return nil, errors.New("regmonitor: too many items")
		}
	}
	return out, nil
}

// Allowed says whether an address is of an official source: https, no user, no port, and one of these hosts.
func Allowed(raw string) bool {
	u, err := url.Parse(raw)
	if err != nil || u.Scheme != "https" || u.User != nil || u.Port() != "" || len(raw) > 500 {
		return false
	}
	switch u.Hostname() {
	case "anvisa.gov.br", "www.anvisa.gov.br", "anvisalegis.datalegis.net", "www.in.gov.br":
		return true
	case "www.gov.br":
		return strings.HasPrefix(u.Path, "/anvisa/")
	}
	return false
}

// clean keeps plain text only: what comes from outside is data, never markup nor instruction.
func clean(s string, max int) string {
	s = strings.Join(strings.Fields(strings.Map(func(r rune) rune {
		if unicode.IsControl(r) && !unicode.IsSpace(r) || r == '<' || r == '>' {
			return -1
		}
		return r
	}, strings.ToValidUTF8(s, ""))), " ")
	if r := []rune(s); len(r) > max {
		s = string(r[:max])
	}
	return s
}

// Result counts one run.
type Result struct {
	New     int // queued for a curator
	Same    int // already known
	Refused int // outside the official sources, or without a title
}

func fetch(ctx context.Context, src Source, wait time.Duration) (items []Item, err error) {
	for try := range 3 {
		attempt, cancel := context.WithTimeout(ctx, timeout)
		items, err = src.Fetch(attempt)
		cancel()
		if err == nil {
			return items, nil
		}
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(wait << try):
		}
	}
	return nil, err
}

// Run reads the source once and queues what is new or changed. Running it again queues nothing twice. wait is the
// first pause between tries.
func Run(ctx context.Context, pool *pgxpool.Pool, src Source, wait time.Duration) (Result, error) {
	var out Result
	var open bool
	err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		return tx.QueryRow(ctx, `SELECT count(*) = $1 AND bool_and(NOT ok) AND max(at) > now() - $2::interval
			FROM (SELECT ok, at FROM guide_monitor_run ORDER BY id DESC LIMIT $1) last`, breakAfter, breakFor).Scan(&open)
	})
	if err != nil {
		return out, err
	}
	if open {
		return out, ErrOpen
	}
	items, fetchErr := fetch(ctx, src, wait)
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		if fetchErr != nil {
			_, err := tx.Exec(ctx, `INSERT INTO guide_monitor_run (ok, note) VALUES (false, $1)`, clean(fetchErr.Error(), 300))
			return err
		}
		slices.SortStableFunc(items, func(a, b Item) int { return strings.Compare(a.URL, b.URL) })
		for _, i := range items {
			title := clean(i.Title, 200)
			if !Allowed(i.URL) || title == "" {
				out.Refused++
				continue
			}
			sum := sha256.Sum256([]byte(title + "\n" + clean(i.Body, maxBytes)))
			tag, err := tx.Exec(ctx, `INSERT INTO guide_monitor_item (url, title, digest, version)
				SELECT $1, $2, $3, coalesce(max(version), 0) + 1 FROM guide_monitor_item WHERE url = $1
				ON CONFLICT (url, digest) DO NOTHING`, i.URL, title, hex.EncodeToString(sum[:]))
			if err != nil {
				return err
			}
			if tag.RowsAffected() == 0 {
				out.Same++
			} else {
				out.New++
			}
		}
		_, err := tx.Exec(ctx, `INSERT INTO guide_monitor_run (ok, found, note) VALUES (true, $1, $2)`, out.New,
			fmt.Sprintf("%d conhecidos, %d recusados", out.Same, out.Refused))
		return err
	})
	return out, errors.Join(fetchErr, err)
}
