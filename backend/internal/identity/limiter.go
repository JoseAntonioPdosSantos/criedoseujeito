package identity

import (
	"sync"
	"time"
)

// Limiter counts attempts per key in a fixed window. It lives in memory: the
// API runs as a single instance (docs/discovery/12 §3).
type Limiter struct {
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

// Allow records an attempt and reports whether it may proceed. Counting before
// the password check stops parallel guesses from slipping through.
func (l *Limiter) Allow(key string) bool {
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
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.entries, key)
}
