package identity

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"log/slog"
	"sync"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Limiter counts attempts per key in a fixed window. One made with NewLimiter
// lives in the memory of the program and serves what only costs the program;
// one made with NewDurable keeps the count in the database, for what guards a
// way in: it holds across instances and restarts (decision 0061).
type Limiter struct {
	pool   *pgxpool.Pool
	bucket string

	max    int
	window time.Duration
	now    func() time.Time

	mu      sync.Mutex
	entries map[string]entry
	swept   time.Time
}

type entry struct {
	count int
	until time.Time
}

func NewLimiter(max int, window time.Duration) *Limiter {
	return &Limiter{max: max, window: window, now: time.Now, entries: map[string]entry{}}
}

// NewDurable is a limiter whose count is in the database. The key is kept only as a keyed hash: addresses, e-mails
// and phone numbers do not go into it.
func NewDurable(pool *pgxpool.Pool, bucket string, max int, window time.Duration) *Limiter {
	return &Limiter{pool: pool, bucket: bucket, max: max, window: window}
}

func (l *Limiter) key(key string) []byte {
	m := hmac.New(sha256.New, pepper)
	m.Write([]byte("rate-limit|" + key))
	return m.Sum(nil)
}

// Allow records an attempt and reports whether it may proceed. Counting before
// the password check stops parallel guesses from slipping through.
func (l *Limiter) Allow(key string) bool {
	if l.pool != nil {
		return l.count(key)
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	now := l.now()
	if now.Sub(l.swept) >= l.window {
		for k, e := range l.entries {
			if !now.Before(e.until) {
				delete(l.entries, k)
			}
		}
		l.swept = now
	}
	e := l.entries[key]
	if !now.Before(e.until) {
		e = entry{until: now.Add(l.window)}
	}
	if e.count >= l.max {
		return false
	}
	e.count++
	l.entries[key] = e
	return true
}

// Reset forgets a key, after a successful login.
func (l *Limiter) Reset(key string) {
	if l.pool != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		defer cancel()
		if _, err := l.pool.Exec(ctx, `DELETE FROM rate_limit WHERE bucket = $1 AND key = $2`, l.bucket, l.key(key)); err != nil {
			slog.Error("reset a limit", "bucket", l.bucket, "error", err)
		}
		return
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.entries, key)
}

// count adds a try in one statement, so tries made at the same moment are all counted. When it cannot be counted
// the try does not go on.
func (l *Limiter) count(key string) bool {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	var hits int
	err := l.pool.QueryRow(ctx, `
		INSERT INTO rate_limit AS r (bucket, key, hits, expires_at) VALUES ($1, $2, 1, now() + $3::interval)
		ON CONFLICT (bucket, key) DO UPDATE SET
		  hits = CASE WHEN r.expires_at <= now() THEN 1 ELSE least(r.hits + 1, $4 + 1) END,
		  expires_at = CASE WHEN r.expires_at <= now() THEN excluded.expires_at ELSE r.expires_at END
		RETURNING hits`, l.bucket, l.key(key), l.window, l.max).Scan(&hits)
	if err != nil {
		slog.Error("count a limit", "bucket", l.bucket, "error", err)
		return false
	}
	return hits <= l.max
}
