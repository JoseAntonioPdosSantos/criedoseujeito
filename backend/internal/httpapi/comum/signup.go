package comum

import (
	"net/http"
)

func (s *Server) FieldProblem(w http.ResponseWriter, r *http.Request, field, message string) {
	Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos", map[string]string{"field": field, "message": message})
}
