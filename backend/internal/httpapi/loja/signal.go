package loja

// What the public search leaves behind (decision 0074), only where turned on: a count, never who searched or what was
// typed. A search with a food restriction is not counted at all, because it says something about health.

import (
	"net/http"
	"strings"
	"time"

	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/intelligence"
)

// perAddress is how many searches of one address are counted in a day.
var perAddress = identity.NewLimiter(20, 24*time.Hour)

var bots = []string{"bot", "crawl", "spider", "slurp", "curl", "wget", "python", "headless", "monitor"}

func (s *server) signal(r *http.Request, q discover.Query, page discover.Page) {
	agent := strings.ToLower(r.UserAgent())
	if q.Cursor != "" || len(q.Avoid) > 0 || agent == "" || !feature.On(r.Context(), s.Pool, feature.Intelligence) {
		return
	}
	for _, b := range bots {
		if strings.Contains(agent, b) {
			return
		}
	}
	ip := comum.ClientIP(r)
	if !perAddress.Allow(ip) {
		return
	}
	mark := func(v string) []byte { return s.Vault.Mark("search", v) }
	if err := intelligence.Record(r.Context(), s.Pool, mark, ip, q, page.Total > 0, time.Now()); err != nil {
		s.Log.Warn("search count", "requestId", comum.Info(r).ID, "error", err)
	}
}
