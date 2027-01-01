// Package connect is what lets others build on the system (decision 0075): signed notices to an address the shop
// chose, and applications of developers that the platform reviews before they may ask for access.
//
// Nothing is sent to an address that was not released in MC_WEBHOOK_TEST_HOSTS: this delivery has no real sending.
package connect

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"os"
	"slices"
	"strconv"
	"strings"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/connect/outbox"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/verify"
)

// Events are the ones a shop may ask for.
var Events = outbox.Events

// Limits.
const (
	MaxSubscriptions = 3
	// Overlap is how long the secret of before still signs after a new one.
	Overlap     = 24 * time.Hour
	disableAt   = 5
	keep        = 30 * 24 * time.Hour
	SignHeader  = "X-CDSJ-Signature"
	EventHeader = "X-CDSJ-Event-Id"
	// Tolerance is how old a signature a receiver should take.
	Tolerance = 5 * time.Minute
)

// retries are the waits after each failed attempt; after the last one the delivery is given up.
var retries = []time.Duration{time.Minute, 5 * time.Minute, 30 * time.Minute, 2 * time.Hour, 6 * time.Hour}

var (
	ErrNotFound    = errors.New("connect: not found")
	ErrQuota       = errors.New("connect: limit reached")
	ErrDestination = errors.New("connect: this address cannot be used")
	ErrEvents      = errors.New("connect: choose at least one known event")
	ErrSignature   = errors.New("connect: the signature does not hold")
)

// Sign is the signature header of a body at a time, with each secret that is valid.
func Sign(body []byte, at time.Time, secrets ...string) string {
	t := strconv.FormatInt(at.Unix(), 10)
	out := "t=" + t
	for _, s := range secrets {
		h := hmac.New(sha256.New, []byte(s))
		h.Write([]byte(t + "."))
		h.Write(body)
		out += ",v1=" + hex.EncodeToString(h.Sum(nil))
	}
	return out
}

// Verify is what a receiver does: one of the signatures holds and the time is near. The event id is then remembered
// by the receiver, so a repeat is ignored.
func Verify(header string, body []byte, secret string, now time.Time) error {
	var at int64
	var signatures []string
	for _, part := range strings.Split(header, ",") {
		k, v, _ := strings.Cut(strings.TrimSpace(part), "=")
		switch k {
		case "t":
			at, _ = strconv.ParseInt(v, 10, 64)
		case "v1":
			signatures = append(signatures, v)
		}
	}
	when := time.Unix(at, 0)
	if at == 0 || now.Sub(when) > Tolerance || when.Sub(now) > Tolerance {
		return ErrSignature
	}
	_, want, _ := strings.Cut(Sign(body, when, secret), ",v1=")
	for _, s := range signatures {
		if hmac.Equal([]byte(s), []byte(want)) {
			return nil
		}
	}
	return ErrSignature
}

var reserved = []netip.Prefix{
	netip.MustParsePrefix("0.0.0.0/8"), netip.MustParsePrefix("100.64.0.0/10"), netip.MustParsePrefix("192.0.0.0/24"),
	netip.MustParsePrefix("192.0.2.0/24"), netip.MustParsePrefix("198.18.0.0/15"), netip.MustParsePrefix("198.51.100.0/24"),
	netip.MustParsePrefix("203.0.113.0/24"), netip.MustParsePrefix("240.0.0.0/4"), netip.MustParsePrefix("64:ff9b::/96"),
	netip.MustParsePrefix("100::/64"), netip.MustParsePrefix("2001::/23"), netip.MustParsePrefix("2001:db8::/32"),
	netip.MustParsePrefix("2002::/16"),
}

// Public says whether an address is of the open internet.
func Public(ip netip.Addr) bool {
	ip = ip.Unmap()
	return ip.IsValid() && ip.IsGlobalUnicast() && !ip.IsPrivate() && !ip.IsLoopback() && !ip.IsLinkLocalUnicast() &&
		!slices.ContainsFunc(reserved, func(p netip.Prefix) bool { return p.Contains(ip) })
}

func released() []string {
	out := []string{}
	for _, h := range strings.Split(os.Getenv("MC_WEBHOOK_TEST_HOSTS"), ",") {
		if h = strings.ToLower(strings.TrimSpace(h)); h != "" {
			out = append(out, h)
		}
	}
	return out
}

func local(host string) bool { return host == "localhost" || host == "127.0.0.1" || host == "::1" }

// Destination checks an address before it is kept and again before every sending: https (http only to this very
// machine), no credential in it, and no literal address outside the open internet.
func Destination(raw string) (*url.URL, error) {
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" || u.User != nil || u.Fragment != "" || len(raw) > 300 || strings.ContainsAny(raw, " \r\n\t") {
		return nil, ErrDestination
	}
	host := strings.ToLower(u.Hostname())
	if u.Scheme != "https" && !(u.Scheme == "http" && local(host)) {
		return nil, ErrDestination
	}
	if ip, err := netip.ParseAddr(host); err == nil && !local(host) && !Public(ip) {
		return nil, ErrDestination
	}
	if local(host) && !Released(u) {
		return nil, ErrDestination
	}
	return u, nil
}

// Released says whether sending to this address was allowed here.
func Released(u *url.URL) bool {
	port := u.Port()
	if port == "" {
		port = map[string]string{"https": "443", "http": "80"}[u.Scheme]
	}
	return slices.Contains(released(), net.JoinHostPort(strings.ToLower(u.Hostname()), port))
}

// client refuses, at the moment of connecting, any address that is not public, whatever the name resolved to; a
// redirect is not followed.
func client(loopback bool) *http.Client {
	dialer := &net.Dialer{Timeout: 3 * time.Second, Control: func(_, address string, _ syscall.RawConn) error {
		ap, err := netip.ParseAddrPort(address)
		if err != nil || !(Public(ap.Addr()) || loopback && ap.Addr().Unmap().IsLoopback()) {
			return ErrDestination
		}
		return nil
	}}
	return &http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
		Transport: &http.Transport{Proxy: nil, DialContext: dialer.DialContext, DisableKeepAlives: true, TLSHandshakeTimeout: 3 * time.Second}}
}

// post sends one notice; the answer is only its status.
func post(ctx context.Context, address string, body []byte, eventID string, at time.Time, secrets []string) error {
	u, err := Destination(address)
	if err != nil {
		return errors.New("endereço recusado")
	}
	if !Released(u) {
		return errors.New("envio não liberado para este destino")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, u.String(), strings.NewReader(string(body)))
	if err != nil {
		return errors.New("endereço recusado")
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("User-Agent", "CrieDoSeuJeito-Webhooks/1")
	req.Header.Set(EventHeader, eventID)
	req.Header.Set(SignHeader, Sign(body, at, secrets...))
	res, err := client(local(strings.ToLower(u.Hostname()))).Do(req)
	if err != nil {
		return errors.New("sem conexão ou endereço não permitido")
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 4096))
	if res.StatusCode < 200 || res.StatusCode > 299 {
		return errors.New("resposta " + strconv.Itoa(res.StatusCode))
	}
	return nil
}

// Subscription is one address of a shop.
type Subscription struct {
	ID      string
	URL     string
	Events  []string
	Status  string
	Pending int
	Sent    int
	Dead    int
}

func newSecret() string { return "whsec_" + rand.Text() + rand.Text() }

const thisShop = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// Subscribe keeps an address and returns its secret, once. In the shop's transaction.
func Subscribe(ctx context.Context, tx pgx.Tx, vault *verify.Vault, userID, address string, events []string) (secret string, err error) {
	if _, err := Destination(address); err != nil {
		return "", err
	}
	events = slices.DeleteFunc(slices.Clone(events), func(e string) bool { return !slices.Contains(Events, e) })
	if len(events) == 0 {
		return "", ErrEvents
	}
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('webhook:' || current_setting('app.tenant_id', true), 0))`); err != nil {
		return "", err
	}
	id, secret := identity.NewUserID(), newSecret()
	tag, err := tx.Exec(ctx, `INSERT INTO webhook_subscription (id, tenant_id, url, events, secret, created_by)
		SELECT $1, `+thisShop+`, $2, $3, $4, $5 WHERE (SELECT count(*) FROM webhook_subscription) < $6`,
		id, address, events, vault.Seal(secret, id), userID, MaxSubscriptions)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrQuota
	}
	return secret, err
}

func changed(err error, rows int64) error {
	if err == nil && rows == 0 {
		return ErrNotFound
	}
	return err
}

// Rotate gives a new secret; the one before signs along for a day.
func Rotate(ctx context.Context, tx pgx.Tx, vault *verify.Vault, id string, now time.Time) (string, error) {
	secret := newSecret()
	tag, err := tx.Exec(ctx, `UPDATE webhook_subscription SET prev_secret = secret, prev_until = $3, secret = $2 WHERE id::text = $1`,
		id, vault.Seal(secret, id), now.Add(Overlap))
	return secret, changed(err, tag.RowsAffected())
}

// SetStatus pauses or resumes; resuming also forgives the failures.
func SetStatus(ctx context.Context, tx pgx.Tx, id string, active bool) error {
	status := "PAUSED"
	if active {
		status = "ACTIVE"
	}
	tag, err := tx.Exec(ctx, `UPDATE webhook_subscription SET status = $2, failures = CASE WHEN $2 = 'ACTIVE' THEN 0 ELSE failures END WHERE id::text = $1`, id, status)
	return changed(err, tag.RowsAffected())
}

// Delete removes an address with what was waiting for it.
func Delete(ctx context.Context, tx pgx.Tx, id string) error {
	tag, err := tx.Exec(ctx, `DELETE FROM webhook_subscription WHERE id::text = $1`, id)
	return changed(err, tag.RowsAffected())
}

// Replay puts the given-up deliveries of an address back in line, recording who asked.
func Replay(ctx context.Context, tx pgx.Tx, userID, id string, now time.Time) error {
	tag, err := tx.Exec(ctx, `UPDATE webhook_delivery SET status = 'PENDING', attempts = 0, next_attempt_at = $3, replayed_by = $2, replayed_at = $3
		WHERE subscription_id::text = $1 AND status = 'DEAD'`, id, userID, now)
	return changed(err, tag.RowsAffected())
}

// Subscriptions lists the shop's, with how their deliveries since a time went.
func Subscriptions(ctx context.Context, tx pgx.Tx, since time.Time) ([]Subscription, error) {
	rows, err := tx.Query(ctx, `SELECT s.id::text, s.url, s.events, s.status,
		count(d.id) FILTER (WHERE d.status = 'PENDING'), count(d.id) FILTER (WHERE d.status = 'SENT'), count(d.id) FILTER (WHERE d.status = 'DEAD')
		FROM webhook_subscription s LEFT JOIN webhook_delivery d ON d.subscription_id = s.id AND d.created_at >= $1
		GROUP BY s.id ORDER BY s.created_at`, since)
	if err != nil {
		return nil, err
	}
	out := []Subscription{}
	var s Subscription
	_, err = pgx.ForEachRow(rows, []any{&s.ID, &s.URL, &s.Events, &s.Status, &s.Pending, &s.Sent, &s.Dead},
		func() error { out = append(out, s); return nil })
	return out, err
}

type due struct {
	id               int64
	sub, event, body string
	address          string
	secret, previous []byte
	attempts         int
}

// Deliver sends what is due. A delivery is taken with a lease and sent with no transaction open, so a slow receiver
// holds nothing; if the program stops, it is due again when the lease ends.
func Deliver(ctx context.Context, pool *pgxpool.Pool, vault *verify.Vault, now time.Time) error {
	list := []due{}
	err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM webhook_delivery WHERE status <> 'PENDING' AND created_at < $1`, now.Add(-keep)); err != nil {
			return err
		}
		rows, err := tx.Query(ctx, `WITH taken AS (
			  UPDATE webhook_delivery SET attempts = attempts + 1, next_attempt_at = $1::timestamptz + interval '2 minutes'
			  WHERE id IN (SELECT d.id FROM webhook_delivery d JOIN webhook_subscription s ON s.id = d.subscription_id
			    WHERE d.status = 'PENDING' AND d.next_attempt_at <= $1 AND s.status = 'ACTIVE' ORDER BY d.next_attempt_at LIMIT 10 FOR UPDATE OF d SKIP LOCKED)
			  RETURNING id, subscription_id, event_id, body, attempts)
			SELECT t.id, s.id::text, t.event_id::text, t.body, s.url, s.secret, CASE WHEN s.prev_until > $1 THEN s.prev_secret END, t.attempts
			FROM taken t JOIN webhook_subscription s ON s.id = t.subscription_id ORDER BY t.id`, now)
		if err != nil {
			return err
		}
		var d due
		_, err = pgx.ForEachRow(rows, []any{&d.id, &d.sub, &d.event, &d.body, &d.address, &d.secret, &d.previous, &d.attempts},
			func() error { list = append(list, d); return nil })
		return err
	})
	if err != nil {
		return err
	}
	for _, d := range list {
		secrets := []string{}
		for _, sealed := range [][]byte{d.secret, d.previous} {
			if sealed == nil {
				continue
			}
			s, err := vault.Open(sealed, d.sub)
			if err != nil {
				return err
			}
			secrets = append(secrets, s)
		}
		sent := post(ctx, d.address, []byte(d.body), d.event, now, secrets)
		if err := settle(ctx, pool, d, sent, now); err != nil {
			return err
		}
	}
	return nil
}

func settle(ctx context.Context, pool *pgxpool.Pool, d due, sent error, now time.Time) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		if sent == nil {
			if _, err := tx.Exec(ctx, `UPDATE webhook_delivery SET status = 'SENT', last_error = '' WHERE id = $1`, d.id); err != nil {
				return err
			}
			_, err := tx.Exec(ctx, `UPDATE webhook_subscription SET failures = 0 WHERE id = $1`, d.sub)
			return err
		}
		reason := sent.Error()
		if d.attempts <= len(retries) {
			_, err := tx.Exec(ctx, `UPDATE webhook_delivery SET next_attempt_at = $2, last_error = $3 WHERE id = $1`, d.id, now.Add(retries[d.attempts-1]), reason)
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE webhook_delivery SET status = 'DEAD', last_error = $2 WHERE id = $1`, d.id, reason); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `UPDATE webhook_subscription SET failures = failures + 1,
			status = CASE WHEN failures + 1 >= $2 THEN 'DISABLED' ELSE status END WHERE id = $1`, d.sub, disableAt)
		return err
	})
}
