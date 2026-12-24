package registry

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

// Synthetic answers in the shapes the services document; the numbers are not of real companies.
const brasil = `{"razao_social":"EMPRESA FICTICIA LTDA","nome_fantasia":"Ficticia","descricao_situacao_cadastral":"ATIVA",
"data_inicio_atividade":"2020-01-02","cnae_fiscal":4721102,"cnae_fiscal_descricao":"Padaria","municipio":"CIDADE","uf":"MS",
"cnaes_secundarios":[{"codigo":1091102,"descricao":"Producao"},{"codigo":0,"descricao":"Não informada"}],"qsa":[{"nome_socio":"X"}]}`

func TestBrasilAPI(t *testing.T) {
	status := http.StatusOK
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(status)
		_, _ = w.Write([]byte(brasil))
	}))
	defer srv.Close()
	p := &BrasilAPI{Base: srv.URL, Client: client()}
	c, err := p.Lookup(context.Background(), "12ABC34501DE35")
	if err != nil || c.Status != Active || c.MainCNAE.Code != "4721102" || len(c.SecondaryCNAE) != 1 || c.Official {
		t.Fatalf("%+v %v", c, err)
	}
	for code, want := range map[int]error{404: ErrNotFound, 429: ErrUnavailable, 500: ErrUnavailable} {
		status = code
		if _, err := p.Lookup(context.Background(), "x"); !errors.Is(err, want) {
			t.Errorf("%d: %v", code, err)
		}
	}
}

func TestSerproBothShapesAndTokenRenewal(t *testing.T) {
	for name, body := range map[string]string{
		"camel": `{"ni":"1","nomeEmpresarial":"E LTDA","situacaoCadastral":{"codigo":"2","data":"2021-01-01"},"cnaePrincipal":{"codigo":"4721102"},"cnaeSecundarias":[{"codigo":"1091102"}],"endereco":{"municipio":{"descricao":"CIDADE"},"uf":"MS"}}`,
		"snake": `{"nome_empresarial":"E LTDA","situacao_cadastral":{"codigo":"8"},"cnae_principal":{"codigo":"4721102"},"endereco":{"municipio":"CIDADE","uf":"MS"}}`,
	} {
		var tokens, calls atomic.Int32
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path == "/token" {
				tokens.Add(1)
				if u, p, _ := r.BasicAuth(); u != "k" || p != "s" {
					w.WriteHeader(401)
					return
				}
				_, _ = w.Write([]byte(`{"access_token":"t","expires_in":3000}`))
				return
			}
			if calls.Add(1) == 1 {
				w.WriteHeader(401) // the token died early
				return
			}
			_, _ = w.Write([]byte(body))
		}))
		p := &Serpro{Base: srv.URL, TokenURL: srv.URL + "/token", Key: "k", Secret: "s", Client: client()}
		c, err := p.Lookup(context.Background(), "1")
		srv.Close()
		if err != nil || c.City != "CIDADE" || !c.Official || tokens.Load() != 2 || c.LegalName != "E LTDA" {
			t.Fatalf("%s: %+v %v", name, c, err)
		}
		if name == "camel" && (c.Status != Active || len(c.SecondaryCNAE) != 1) || name == "snake" && c.Status != Closed {
			t.Fatalf("%s: %+v", name, c)
		}
	}
}

type counting struct {
	calls atomic.Int32
	err   error
}

func (c *counting) Lookup(context.Context, string) (Company, error) {
	c.calls.Add(1)
	time.Sleep(20 * time.Millisecond)
	return Company{LegalName: "E"}, c.err
}

func TestCacheAsksOnceAndRestsAfterFailures(t *testing.T) {
	p := &counting{}
	c := NewCached(p, time.Hour)
	var wg sync.WaitGroup
	for range 20 {
		wg.Go(func() { _, _ = c.Lookup(context.Background(), "1") })
	}
	wg.Wait()
	if p.calls.Load() != 1 {
		t.Fatalf("%d calls", p.calls.Load())
	}
	down := &counting{err: ErrUnavailable}
	c = NewCached(down, time.Hour)
	for range 12 {
		_, _ = c.Lookup(context.Background(), "1")
	}
	if down.calls.Load() != 10 { // five failed lookups of two tries, then it rests
		t.Fatalf("%d calls", down.calls.Load())
	}
}

func TestSettings(t *testing.T) {
	t.Setenv("MC_CNPJ_PROVIDER", "brasilapi")
	t.Setenv("MC_CNPJ_URL", "http://example.com")
	if _, err := FromEnv(); err == nil {
		t.Fatal("plain http outside this machine")
	}
	t.Setenv("MC_CNPJ_PROVIDER", "")
	t.Setenv("MC_CNPJ_URL", "")
	if p, err := FromEnv(); p != nil || err != nil {
		t.Fatal("off by default")
	}
}
