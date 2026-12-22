package comum

import (
	"errors"
	"net/http"
	"strconv"

	"criedoseujeito/api/internal/branding"
)

func (s *Server) BrandingError(w http.ResponseWriter, r *http.Request, err error) {
	var invalid *branding.InvalidError
	switch {
	case errors.As(err, &invalid):
		details := make([]map[string]string, len(invalid.Findings))
		for i, f := range invalid.Findings {
			details[i] = map[string]string{"field": f.Field, "level": f.Level, "message": f.Message}
		}
		Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "A identidade visual tem problemas", details...)
	case errors.Is(err, branding.ErrConflict):
		Problem(w, r, http.StatusConflict, "BRANDING_CHANGED", "A aparência mudou em outra tela. Recarregue a página.")
	case errors.Is(err, branding.ErrNotFound), errors.Is(err, branding.ErrNoVersion):
		Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, branding.ErrImage):
		Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "A imagem não pôde ser usada. Envie um PNG, JPEG ou WebP de até 5 MB e 4096 × 4096 pixels.")
	case errors.Is(err, branding.ErrTooMany):
		Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Há imagens demais guardadas para esta loja.")
	default:
		s.LinkError(w, r, err)
	}
}

func WriteAsset(w http.ResponseWriter, a branding.Asset) {
	h := w.Header()
	h.Set("Content-Type", "image/png")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Content-Security-Policy", "default-src 'none'; sandbox")
	h.Set("Cache-Control", "private, max-age=3600")
	h.Set("Content-Length", strconv.Itoa(len(a.Bytes)))
	_, _ = w.Write(a.Bytes)
}
