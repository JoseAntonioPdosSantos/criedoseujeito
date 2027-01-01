package loja

// The review of a quote an assistant made (decision 0067): the person sees it as it stands now and goes on in the
// shop, where the order is made by the usual way. The page needs no sign-in and holds no personal data.

import (
	"errors"
	"net/http"
	"time"

	"criedoseujeito/api/internal/commerce"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

func (s *server) quotePage(w http.ResponseWriter, r *http.Request) {
	ref := r.PathValue("ref")
	v, err := commerce.Open(r.Context(), s.Pool, ref, time.Now())
	status := http.StatusOK
	gone := errors.Is(err, commerce.ErrGone)
	switch {
	case gone:
		status = http.StatusNotFound
	case err != nil:
		s.Fail(w, r, err)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; script-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'")
	h.Set("Referrer-Policy", "no-referrer")
	h.Set("X-Robots-Tag", "noindex, nofollow")
	if !gone {
		// So that the order made afterwards in this browser is counted as coming from the quote. It identifies the
		// quote, not the person.
		http.SetCookie(w, &http.Cookie{Name: comum.QuoteCookie, Value: ref, Path: "/", HttpOnly: true, Secure: true,
			SameSite: http.SameSiteLaxMode, MaxAge: 24 * 60 * 60})
	}
	w.WriteHeader(status)
	if err := discoverPage.ExecuteTemplate(w, "quote", map[string]any{"Gone": gone, "V": v}); err != nil {
		s.Log.Error("quote page", "requestId", comum.Info(r).ID, "error", err)
	}
}

const quoteScript = `// Leaves the quoted products in the shop's own configurator, as if chosen there.
(function () {
  var go = document.getElementById('continuar');
  if (!go) return;
  go.addEventListener('click', function () {
    try {
      sessionStorage.setItem('extras.v2:' + go.dataset.slug, go.dataset.cart);
      // For who identifies themselves in another tab: the cart holds ids and quantities only.
      localStorage.setItem('mc_cotacao:' + go.dataset.slug, JSON.stringify({value: go.dataset.cart, at: Date.now()}));
    } catch (e) {}
  });
})();
`

func (s *server) registerQuote(mux comum.Mux) {
	on := commerce.On()
	limit := identity.NewLimiter(120, 15*time.Minute)
	route := func(pattern string, fn http.HandlerFunc) {
		mux.HandleFunc(pattern, func(w http.ResponseWriter, r *http.Request) {
			switch {
			case !on:
				comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			case !limit.Allow(comum.ClientIP(r)):
				comum.TooMany(w, r, "Muitos acessos em pouco tempo. Aguarde um pouco.")
			default:
				fn(w, r)
			}
		})
	}
	route("GET /encontre/cotacao/{ref}", s.quotePage)
	route("GET /encontre/cotacao.js", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		_, _ = w.Write([]byte(quoteScript))
	})
}
