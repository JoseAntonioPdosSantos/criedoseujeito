// Package cdsj helps another system use Crie do Seu Jeito: checking its notices and searching shops. The shapes are
// those of the OpenAPI description at /desenvolvedores/openapi.json.
package cdsj

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// Tolerance is how old a signature is accepted.
const Tolerance = 5 * time.Minute

// ErrSignature is a notice that is not ours, was changed or is too old.
var ErrSignature = errors.New("cdsj: the signature does not hold")

// OrderEvent is a notice about an order. Remember ID and ignore one already seen: delivery may repeat.
type OrderEvent struct {
	ID         string `json:"id"`
	Type       string `json:"type"`
	Version    int    `json:"version"`
	OccurredAt string `json:"occurredAt"`
	Data       struct {
		Protocol string `json:"protocol"`
		Status   string `json:"status"`
		Day      string `json:"day"`
	} `json:"data"`
}

// Event checks the X-CDSJ-Signature header over the body as received, and reads it.
func Event(header string, body []byte, secret string, now time.Time) (OrderEvent, error) {
	var out OrderEvent
	var at string
	var signatures []string
	for _, part := range strings.Split(header, ",") {
		k, v, _ := strings.Cut(strings.TrimSpace(part), "=")
		switch k {
		case "t":
			at = v
		case "v1":
			signatures = append(signatures, v)
		}
	}
	unix, err := strconv.ParseInt(at, 10, 64)
	if err != nil || now.Sub(time.Unix(unix, 0)).Abs() > Tolerance {
		return out, ErrSignature
	}
	h := hmac.New(sha256.New, []byte(secret))
	h.Write([]byte(at + "."))
	h.Write(body)
	want := hex.EncodeToString(h.Sum(nil))
	for _, s := range signatures {
		if hmac.Equal([]byte(s), []byte(want)) {
			return out, json.Unmarshal(body, &out)
		}
	}
	return out, ErrSignature
}

// SearchPage is a page of the public search.
type SearchPage struct {
	Criteria string            `json:"criterios"`
	Results  []json.RawMessage `json:"resultados"`
	Total    int               `json:"total"`
	Next     string            `json:"proximo_cursor"`
	Partial  bool              `json:"parcial"`
}

// Search asks the public search of an instance; query uses the names of the description, "cidade" at least.
func Search(ctx context.Context, client *http.Client, base string, query url.Values) (SearchPage, error) {
	var out SearchPage
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, strings.TrimRight(base, "/")+"/api/v1/public/discover?"+query.Encode(), nil)
	if err != nil {
		return out, err
	}
	res, err := client.Do(req)
	if err != nil {
		return out, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return out, fmt.Errorf("cdsj: search answered %d", res.StatusCode)
	}
	return out, json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(&out)
}
