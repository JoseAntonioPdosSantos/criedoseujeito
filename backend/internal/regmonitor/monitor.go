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

// ErrBusy: another program is running the monitor now.
var ErrBusy = errors.New("regmonitor: another run is going on")

// bodyKept is how much of the text of a version is kept, to compare with the next one.
const bodyKept = 20000

// Item is a document as the source shows it. Source is the code of the source it came from, Published its declared
// day (YYYY-MM-DD). Error, alone, says that the source could not be read this time.
type Item struct {
	URL       string `json:"url"`
	Title     string `json:"title"`
	Body      string `json:"body"`
	Source    string `json:"source"`
	Published string `json:"published"`
	Error     string `json:"error"`
}

// kindOf is what the words of a document suggest. It is a hint for who reads it, not a conclusion.
func kindOf(title, body string, version int) string {
	text := fold(title + " " + body)
	switch {
	case strings.Contains(text, "consulta publica"):
		return "CONSULTATION"
	case strings.Contains(text, "retifica"):
		return "RECTIFICATION"
	case strings.Contains(text, "revoga"):
		return "REVOCATION_MENTIONED"
	case version > 1:
		return "CHANGED"
	}
	return "NEW"
}

var accents = strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "é", "e", "ê", "e", "í", "i", "ó", "o", "ô", "o", "õ", "o", "ú", "u", "ç", "c")

func fold(s string) string { return accents.Replace(strings.ToLower(s)) }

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
	Failed  int // sources that could not be read: the run is partial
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
	// One run at a time, over all the programs. The lock belongs to the connection, not to a transaction, so that
	// nothing else is held while the source is read.
	conn, err := pool.Acquire(ctx)
	if err != nil {
		return out, err
	}
	defer conn.Release()
	var mine bool
	if err := conn.QueryRow(ctx, `SELECT pg_try_advisory_lock(hashtext('regmonitor'))`).Scan(&mine); err != nil {
		return out, err
	}
	if !mine {
		return out, ErrBusy
	}
	defer func() {
		_, _ = conn.Exec(context.WithoutCancel(ctx), `SELECT pg_advisory_unlock(hashtext('regmonitor'))`)
	}()
	var open bool
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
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
		// What each source answered: empty is a reading, anything else why it was not read.
		sources := map[string]string{}
		for _, i := range items {
			if i.Error != "" {
				sources[i.Source] = clean(i.Error, 300)
				out.Failed++
				continue
			}
			title := clean(i.Title, 200)
			if !Allowed(i.URL) || title == "" {
				out.Refused++
				continue
			}
			if _, failed := sources[i.Source]; !failed {
				sources[i.Source] = ""
			}
			body := clean(i.Body, maxBytes)
			sum := sha256.Sum256([]byte(title + "\n" + body))
			digest := hex.EncodeToString(sum[:])
			var version int
			var known bool
			if err := tx.QueryRow(ctx, `SELECT coalesce(max(version), 0) + 1, coalesce(bool_or(digest = $2), false) FROM guide_monitor_item WHERE url = $1`,
				i.URL, digest).Scan(&version, &known); err != nil {
				return err
			}
			if known {
				out.Same++
				continue
			}
			var published *time.Time
			if day, err := time.Parse(time.DateOnly, i.Published); err == nil {
				published = &day
			}
			if _, err := tx.Exec(ctx, `INSERT INTO guide_monitor_item (url, title, digest, version, source, body, kind, published_on)
				VALUES ($1, $2, $3, $4, (SELECT code FROM guide_monitor_source WHERE code = $5), $6, $7, $8) ON CONFLICT (url, digest) DO NOTHING`,
				i.URL, title, digest, version, i.Source, clean(body, bodyKept), kindOf(title, body, version), published); err != nil {
				return err
			}
			out.New++
		}
		for code, problem := range sources {
			if _, err := tx.Exec(ctx, `UPDATE guide_monitor_source SET last_attempt_at = now(), last_error = $2,
				last_success_at = CASE WHEN $2 = '' THEN now() ELSE last_success_at END WHERE code = $1`, code, problem); err != nil {
				return err
			}
		}
		_, err := tx.Exec(ctx, `INSERT INTO guide_monitor_run (ok, partial, found, note) VALUES (true, $1, $2, $3)`, out.Failed > 0, out.New,
			fmt.Sprintf("%d conhecidos, %d recusados, %d fontes sem leitura", out.Same, out.Refused, out.Failed))
		return err
	})
	return out, errors.Join(fetchErr, err)
}
