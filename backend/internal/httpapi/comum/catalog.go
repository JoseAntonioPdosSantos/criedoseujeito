package comum

import (
	"errors"
	"net/http"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/pricing"
)

func (s *Server) CatalogError(w http.ResponseWriter, r *http.Request, err error) {
	var invalid *catalog.ValidationError
	var limit *PlanLimitError
	var choice *pricing.ChoiceError
	switch {
	case errors.As(err, &limit):
		Problem(w, r, http.StatusUnprocessableEntity, "PLAN_LIMIT", limit.Message)
	case errors.As(err, &invalid):
		details := make([]map[string]string, len(invalid.Problems))
		for i, message := range invalid.Problems {
			details[i] = map[string]string{"message": message}
		}
		Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Catálogo incompleto ou inválido", details...)
	case errors.As(err, &choice):
		Problem(w, r, http.StatusUnprocessableEntity, "INVALID_CHOICE", "Escolha indisponível",
			map[string]string{"field": choice.Field, "message": choice.Message})
	case errors.Is(err, catalog.ErrConflict):
		Problem(w, r, http.StatusConflict, "CATALOG_CHANGED", "O rascunho mudou em outra tela. Recarregue a página.")
	case errors.Is(err, catalog.ErrNoChanges):
		Problem(w, r, http.StatusConflict, "NO_CHANGES", "Não há alterações para publicar: os clientes já veem este cardápio.")
	case errors.Is(err, catalog.ErrNotPublished):
		Problem(w, r, http.StatusNotFound, "NOT_PUBLISHED", "A confeitaria ainda está preparando o cardápio")
	default:
		s.LinkError(w, r, err)
	}
}
