// Package registry looks a company up in the public register (CNPJ). It keeps only what the platform has a use
// for: never partners, addresses in full, capital or contacts.
package registry

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math/rand/v2"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Status of a registration, as the Receita Federal names them.
const (
	Active    = "ATIVA"
	Suspended = "SUSPENSA"
	Unfit     = "INAPTA"
	Closed    = "BAIXADA"
	Void      = "NULA"
	Unknown   = "DESCONHECIDA"
)

// Company is the normalised answer.
type Company struct {
	CNPJ          string     `json:"cnpj"`
	LegalName     string     `json:"legalName"`
	TradeName     string     `json:"tradeName"`
	Status        string     `json:"status"`
	StatusDate    string     `json:"statusDate"`
	OpenedOn      string     `json:"openedOn"`
	LegalNature   string     `json:"legalNature"`
	MainCNAE      Activity   `json:"mainCnae"`
	SecondaryCNAE []Activity `json:"secondaryCnaes"`
	City          string     `json:"city"`
	State         string     `json:"state"`
	// Source says who answered; Official is true only for the government's own service.
	Source    string    `json:"source"`
	Official  bool      `json:"official"`
	FetchedAt time.Time `json:"fetchedAt"`
}

// Activity is a CNAE as the register gives it.
type Activity struct {
	Code        string `json:"code"`
	Description string `json:"description"`
}

var (
	// ErrNotFound: the register has no such number.
	ErrNotFound = errors.New("registry: company not found")
	// ErrUnavailable: it could not be asked. It says nothing about the company.
	ErrUnavailable = errors.New("registry: the register cannot be consulted now")
)

// Provider answers about a CNPJ already validated and without punctuation.
type Provider interface {
	Lookup(ctx context.Context, cnpj string) (Company, error)
}

// FromEnv builds the provider the settings choose. MC_CNPJ_PROVIDER is "serpro" (official), "brasilapi" (a third
// party over the Receita's open data) or empty: no consultation. MC_CNPJ_URL is the base address of the service.
func FromEnv() (Provider, error) {
	base := strings.TrimRight(os.Getenv("MC_CNPJ_URL"), "/")
	if base != "" && !safeBase(base) {
		return nil, errors.New("registry: MC_CNPJ_URL must be https (or a loopback address)")
	}
	var p Provider
	switch name := os.Getenv("MC_CNPJ_PROVIDER"); name {
	case "":
		return nil, nil
	case "brasilapi":
		if base == "" {
			base = "https://brasilapi.com.br/api/cnpj/v1"
		}
		p = &BrasilAPI{Base: base, Client: client()}
	case "serpro":
		key, secret, token := os.Getenv("MC_SERPRO_KEY"), os.Getenv("MC_SERPRO_SECRET"), os.Getenv("MC_SERPRO_TOKEN_URL")
		if base == "" || key == "" || secret == "" {
			return nil, errors.New("registry: serpro needs MC_CNPJ_URL, MC_SERPRO_KEY and MC_SERPRO_SECRET")
		}
		if token == "" {
			token = "https://gateway.apiserpro.serpro.gov.br/token"
		}
		if !safeBase(token) {
			return nil, errors.New("registry: MC_SERPRO_TOKEN_URL must be https")
		}
		p = &Serpro{Base: base, TokenURL: token, Key: key, Secret: secret, Client: client()}
	default:
		return nil, fmt.Errorf("registry: unknown MC_CNPJ_PROVIDER %q", name)
	}
	return NewCached(p, 24*time.Hour), nil
}

func safeBase(u string) bool {
	p, err := url.Parse(u)
	return err == nil && (p.Scheme == "https" || p.Scheme == "http" && (p.Hostname() == "127.0.0.1" || p.Hostname() == "localhost"))
}

// The address is fixed by the settings: redirects are not followed to anywhere else.
func client() *http.Client {
	return &http.Client{Timeout: 8 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
}

func get(ctx context.Context, c *http.Client, address, bearer string, out any) (int, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, address, nil)
	if err != nil {
		return 0, err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "criedoseujeito")
	if bearer != "" {
		req.Header.Set("Authorization", "Bearer "+bearer)
	}
	res, err := c.Do(req)
	if err != nil {
		return 0, ErrUnavailable
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK && res.StatusCode != http.StatusPartialContent {
		return res.StatusCode, nil
	}
	if err := json.NewDecoder(io.LimitReader(res.Body, 1<<20)).Decode(out); err != nil {
		return res.StatusCode, ErrUnavailable
	}
	return res.StatusCode, nil
}

// failure turns a status into what it means; only a clear "no such company" is ErrNotFound.
func failure(status int) error {
	switch status {
	case http.StatusOK, http.StatusPartialContent:
		return nil
	case http.StatusNotFound:
		return ErrNotFound
	}
	return ErrUnavailable
}

// BrasilAPI is a public third party over the open data of the Receita Federal. It is not an official consultation.
type BrasilAPI struct {
	Base   string
	Client *http.Client
}

func (b *BrasilAPI) Lookup(ctx context.Context, cnpj string) (Company, error) {
	var in struct {
		Legal   string      `json:"razao_social"`
		Trade   string      `json:"nome_fantasia"`
		Status  string      `json:"descricao_situacao_cadastral"`
		Since   string      `json:"data_situacao_cadastral"`
		Opened  string      `json:"data_inicio_atividade"`
		Nature  string      `json:"natureza_juridica"`
		Code    json.Number `json:"cnae_fiscal"`
		Text    string      `json:"cnae_fiscal_descricao"`
		City    string      `json:"municipio"`
		State   string      `json:"uf"`
		Seconds []struct {
			Code json.Number `json:"codigo"`
			Text string      `json:"descricao"`
		} `json:"cnaes_secundarios"`
	}
	status, err := get(ctx, b.Client, b.Base+"/"+url.PathEscape(cnpj), "", &in)
	if err == nil {
		err = failure(status)
	}
	if err != nil {
		return Company{}, err
	}
	out := Company{CNPJ: cnpj, LegalName: in.Legal, TradeName: in.Trade, Status: statusName(in.Status), StatusDate: in.Since,
		OpenedOn: in.Opened, LegalNature: in.Nature, MainCNAE: activity(in.Code.String(), in.Text), City: in.City, State: in.State,
		Source: "BrasilAPI (terceiro, dados abertos da Receita Federal)", FetchedAt: time.Now()}
	for _, s := range in.Seconds {
		if a := activity(s.Code.String(), s.Text); a.Code != "" {
			out.SecondaryCNAE = append(out.SecondaryCNAE, a)
		}
	}
	return out, nil
}

func activity(code, text string) Activity {
	n, err := strconv.Atoi(code)
	if err != nil || n <= 0 {
		return Activity{}
	}
	return Activity{Code: fmt.Sprintf("%07d", n), Description: text}
}

func statusName(s string) string {
	switch v := strings.ToUpper(strings.TrimSpace(s)); v {
	case Active, Suspended, Unfit, Closed, Void:
		return v
	}
	return Unknown
}

// Serpro is the official "API Consulta CNPJ". Its documentation shows the fields both as camelCase and as
// snake_case, so both are read.
type Serpro struct {
	Base, TokenURL, Key, Secret string
	Client                      *http.Client

	mu      sync.Mutex
	token   string
	expires time.Time
}

func (s *Serpro) bearer(ctx context.Context, renew bool) (string, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if !renew && s.token != "" && time.Now().Before(s.expires) {
		return s.token, nil
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.TokenURL, strings.NewReader("grant_type=client_credentials"))
	if err != nil {
		return "", err
	}
	req.SetBasicAuth(s.Key, s.Secret)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	res, err := s.Client.Do(req)
	if err != nil {
		return "", ErrUnavailable
	}
	defer res.Body.Close()
	var out struct {
		Token string `json:"access_token"`
		In    int    `json:"expires_in"`
	}
	if res.StatusCode != http.StatusOK || json.NewDecoder(io.LimitReader(res.Body, 1<<16)).Decode(&out) != nil || out.Token == "" {
		return "", ErrUnavailable
	}
	s.token, s.expires = out.Token, time.Now().Add(time.Duration(max(out.In-60, 60))*time.Second)
	return s.token, nil
}

func (s *Serpro) Lookup(ctx context.Context, cnpj string) (Company, error) {
	var in map[string]json.RawMessage
	var status int
	for _, renew := range []bool{false, true} {
		token, err := s.bearer(ctx, renew)
		if err != nil {
			return Company{}, err
		}
		if status, err = get(ctx, s.Client, s.Base+"/basica/"+url.PathEscape(cnpj), token, &in); err != nil {
			return Company{}, err
		}
		if status != http.StatusUnauthorized {
			break
		}
	}
	if err := failure(status); err != nil {
		return Company{}, err
	}
	pick := func(m map[string]json.RawMessage, names ...string) json.RawMessage {
		for _, n := range names {
			if v, ok := m[n]; ok {
				return v
			}
		}
		return nil
	}
	text := func(v json.RawMessage) string {
		var s string
		if json.Unmarshal(v, &s) != nil {
			s = strings.Trim(string(v), `"`)
			if s == "null" || strings.HasPrefix(s, "{") {
				return ""
			}
		}
		return strings.TrimSpace(s)
	}
	object := func(v json.RawMessage) map[string]json.RawMessage {
		m := map[string]json.RawMessage{}
		_ = json.Unmarshal(v, &m)
		return m
	}
	act := func(v json.RawMessage) Activity {
		m := object(v)
		return activity(text(m["codigo"]), text(m["descricao"]))
	}
	situation := object(pick(in, "situacaoCadastral", "situacao_cadastral"))
	address := object(in["endereco"])
	city := text(address["municipio"])
	if city == "" {
		city = text(object(address["municipio"])["descricao"])
	}
	names := map[string]string{"1": Void, "2": Active, "3": Suspended, "4": Unfit, "5": Active, "8": Closed}
	state := names[strings.TrimLeft(text(situation["codigo"]), "0")]
	if state == "" {
		state = Unknown
	}
	out := Company{CNPJ: cnpj, LegalName: text(pick(in, "nomeEmpresarial", "nome_empresarial")),
		TradeName: text(pick(in, "nomeFantasia", "nome_fantasia")), Status: state, StatusDate: text(situation["data"]),
		OpenedOn:    text(pick(in, "dataAbertura", "data_abertura")),
		LegalNature: text(object(pick(in, "naturezaJuridica", "natureza_juridica"))["descricao"]),
		MainCNAE:    act(pick(in, "cnaePrincipal", "cnae_principal")), City: city, State: text(address["uf"]),
		Source: "Serpro, API Consulta CNPJ (Receita Federal)", Official: true, FetchedAt: time.Now()}
	if out.LegalName == "" {
		return Company{}, ErrUnavailable // not the shape expected: better unknown than wrong
	}
	var seconds []json.RawMessage
	_ = json.Unmarshal(pick(in, "cnaeSecundarias", "cnae_secundarias"), &seconds)
	for _, v := range seconds {
		if a := act(v); a.Code != "" {
			out.SecondaryCNAE = append(out.SecondaryCNAE, a)
		}
	}
	return out, nil
}

// Cached keeps answers for a while, asks once for simultaneous requests of the same number, and stops asking for a
// moment after repeated failures.
type Cached struct {
	next Provider
	ttl  time.Duration

	mu       sync.Mutex
	kept     map[string]entry
	flying   map[string]chan struct{}
	failures int
	openTill time.Time
}

type entry struct {
	company Company
	err     error
	till    time.Time
}

// NewCached wraps a provider.
func NewCached(next Provider, ttl time.Duration) *Cached {
	return &Cached{next: next, ttl: ttl, kept: map[string]entry{}, flying: map[string]chan struct{}{}}
}

func (c *Cached) Lookup(ctx context.Context, cnpj string) (Company, error) {
	for {
		c.mu.Lock()
		if e, ok := c.kept[cnpj]; ok && time.Now().Before(e.till) {
			c.mu.Unlock()
			return e.company, e.err
		}
		if time.Now().Before(c.openTill) {
			c.mu.Unlock()
			return Company{}, ErrUnavailable
		}
		wait, busy := c.flying[cnpj]
		if !busy {
			c.flying[cnpj] = make(chan struct{})
			c.mu.Unlock()
			break
		}
		c.mu.Unlock()
		select {
		case <-wait:
		case <-ctx.Done():
			return Company{}, ErrUnavailable
		}
	}
	company, err := c.next.Lookup(ctx, cnpj)
	if errors.Is(err, ErrUnavailable) { // one more try, a moment later
		select {
		case <-time.After(200*time.Millisecond + rand.N(200*time.Millisecond)):
			company, err = c.next.Lookup(ctx, cnpj)
		case <-ctx.Done():
		}
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	close(c.flying[cnpj])
	delete(c.flying, cnpj)
	switch {
	case errors.Is(err, ErrUnavailable):
		if c.failures++; c.failures >= 5 {
			c.openTill, c.failures = time.Now().Add(30*time.Second), 0
		}
	default:
		c.failures = 0
		if len(c.kept) > 5000 {
			clear(c.kept)
		}
		ttl := c.ttl
		if err != nil {
			ttl = time.Minute
		}
		c.kept[cnpj] = entry{company, err, time.Now().Add(ttl)}
	}
	return company, err
}
