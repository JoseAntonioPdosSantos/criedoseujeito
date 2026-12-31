package comum

import (
	"net"
	"net/url"
	"strings"
)

// shopDomain is the domain the shops' addresses are announced under: the configured one, or else the host the system
// is reached at. A host that is only a way in for now (a quick tunnel, a number, this machine) is nobody's commercial
// address, so none is announced.
func shopDomain(configured, publicURL string) string {
	if d := strings.TrimSpace(configured); d != "" {
		if _, rest, ok := strings.Cut(d, "://"); ok {
			d = rest
		}
		return strings.Trim(d, "/")
	}
	u, err := url.Parse(publicURL)
	if err != nil {
		return ""
	}
	host := u.Hostname()
	if !strings.Contains(host, ".") || net.ParseIP(host) != nil || strings.HasSuffix(host, ".trycloudflare.com") ||
		strings.HasSuffix(host, ".localhost") || strings.HasSuffix(host, ".test") {
		return ""
	}
	return u.Host
}
