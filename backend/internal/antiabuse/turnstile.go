// Package antiabuse checks that a form was filled by a person, with Cloudflare Turnstile.
package antiabuse

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

var (
	// ErrRefused: the challenge was not passed, or was used already.
	ErrRefused = errors.New("antiabuse: challenge refused")
	// ErrUnavailable: the service could not be asked.
	ErrUnavailable = errors.New("antiabuse: challenge cannot be checked now")
)

// Turnstile verifies tokens on the server. A nil one accepts: the protection is not configured.
type Turnstile struct {
	SiteKey, secret, URL, host string
	client                     *http.Client
}

// FromEnv reads MC_TURNSTILE_SITE_KEY and MC_TURNSTILE_SECRET; host is the public host the answer must be for.
func FromEnv(publicURL string) (*Turnstile, error) {
	site, secret := os.Getenv("MC_TURNSTILE_SITE_KEY"), os.Getenv("MC_TURNSTILE_SECRET")
	if site == "" && secret == "" {
		return nil, nil
	}
	if site == "" || secret == "" {
		return nil, errors.New("antiabuse: set both MC_TURNSTILE_SITE_KEY and MC_TURNSTILE_SECRET")
	}
	u, err := url.Parse(publicURL)
	if err != nil {
		return nil, err
	}
	t := New(site, secret, "https://challenges.cloudflare.com/turnstile/v0/siteverify")
	t.host = u.Hostname()
	return t, nil
}

// New builds a verifier against an address.
func New(site, secret, address string) *Turnstile {
	return &Turnstile{SiteKey: site, secret: secret, URL: address, client: &http.Client{Timeout: 8 * time.Second}}
}

// Verify checks a token for an action.
func (t *Turnstile) Verify(ctx context.Context, token, action, ip string) error {
	if t == nil {
		return nil
	}
	if token == "" || len(token) > 2048 {
		return ErrRefused
	}
	form := url.Values{"secret": {t.secret}, "response": {token}, "remoteip": {ip}}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, t.URL, strings.NewReader(form.Encode()))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	res, err := t.client.Do(req)
	if err != nil {
		return ErrUnavailable
	}
	defer res.Body.Close()
	var out struct {
		Success  bool   `json:"success"`
		Action   string `json:"action"`
		Hostname string `json:"hostname"`
	}
	if res.StatusCode != http.StatusOK || json.NewDecoder(io.LimitReader(res.Body, 1<<16)).Decode(&out) != nil {
		return ErrUnavailable
	}
	if !out.Success || out.Action != "" && out.Action != action || t.host != "" && out.Hostname != t.host {
		return ErrRefused
	}
	return nil
}
