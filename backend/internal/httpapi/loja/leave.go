package loja

// The way out of a shop's messages (decision 0070): the address that went in the message, no sign in, no script.

import (
	"errors"
	"html/template"
	"net/http"

	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/httpapi/comum"
)

var leavePage = template.Must(template.New("").Parse(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Não receber mais · Crie do Seu Jeito</title>
<link rel="stylesheet" href="/encontre/estilo.css"></head><body><main>
{{if .Done}}<h1>Pronto</h1><p role="status">Você não vai mais receber novidades de {{.Shop}}.</p>
{{else}}<h1>Parar de receber novidades</h1><p>Loja: <strong>{{.Shop}}</strong></p>
<form method="post"><button type="submit">Não quero mais receber</button></form>{{end}}
</main></body></html>`))

func (s *server) leave(w http.ResponseWriter, r *http.Request) {
	token := r.PathValue("token")
	_, name, _, err := growth.Leaving(r.Context(), s.Pool, token)
	if errors.Is(err, growth.ErrNotFound) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	}
	if err == nil && r.Method == http.MethodPost {
		err = growth.Leave(r.Context(), s.Pool, token)
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
	h.Set("X-Robots-Tag", "noindex, nofollow")
	h.Set("Referrer-Policy", "no-referrer")
	if err := leavePage.Execute(w, map[string]any{"Shop": name, "Done": r.Method == http.MethodPost}); err != nil {
		s.Log.Error("leave page", "error", err)
	}
}
