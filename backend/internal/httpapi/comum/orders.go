package comum

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/retention"
	"criedoseujeito/api/internal/scheduling"
	"criedoseujeito/api/internal/shoplife"
)

// Notify tells the customer after the change was saved. A failure never undoes
// it: the panel offers to send the message by hand.
func (s *Server) Notify(r *http.Request, tenantID, phone, text string) bool {
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 8*time.Second)
	defer cancel()
	if err := s.WhatsApp.Send(ctx, tenantID, phone, text); err != nil {
		s.Log.Warn("order notice not sent", "requestId", Info(r).ID, "tenantId", tenantID, "error", err)
		return false
	}
	return true
}

func (s *Server) OrderError(w http.ResponseWriter, r *http.Request, err error) {
	var field *ordering.FieldError
	var tooMany *ordering.TooManyError
	switch {
	case errors.As(err, &field):
		Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", field.Message,
			map[string]string{"field": field.Field, "message": field.Message})
	case errors.Is(err, ordering.ErrCatalogChanged):
		Problem(w, r, http.StatusConflict, "CATALOG_CHANGED", "A confeitaria atualizou o cardápio. Revise seu bolo.")
	case errors.Is(err, attendance.ErrPreview):
		Problem(w, r, http.StatusConflict, "PREVIEW", "Esta é a prévia da loja: nada é enviado.")
	case errors.Is(err, shoplife.ErrNotTaking):
		Problem(w, r, http.StatusConflict, "SHOP_PAUSED", shoplife.NotTaking)
	case errors.Is(err, ordering.ErrSalesClosed):
		Problem(w, r, http.StatusConflict, "SALES_CLOSED", "A pronta entrega de hoje já foi encerrada.")
	case errors.Is(err, ordering.ErrSoldOut):
		Problem(w, r, http.StatusConflict, "SOLD_OUT", "Acabou ou restam menos do que você pediu. Confira a lista.")
	case errors.Is(err, ordering.ErrPriceChanged):
		Problem(w, r, http.StatusConflict, "PRICE_CHANGED", "O valor mudou. Confira antes de enviar.")
	case errors.Is(err, ordering.ErrUnavailable), errors.Is(err, scheduling.ErrNotSet):
		Problem(w, r, http.StatusConflict, "SLOT_UNAVAILABLE", "Essa data não está mais disponível. Escolha outra.")
	case errors.As(err, &tooMany):
		Problem(w, r, http.StatusConflict, "TOO_MANY_ORDERS", fmt.Sprintf(
			"Você já tem %d pedidos aguardando resposta da confeitaria. Quando ela responder a um deles, você poderá enviar outro.", tooMany.Max))
	case errors.Is(err, ordering.ErrKeyReused):
		Problem(w, r, http.StatusConflict, "IDEMPOTENCY_KEY_REUSED", "Recarregue a página e envie de novo.")
	case errors.Is(err, photos.ErrTooMany):
		Problem(w, r, http.StatusConflict, "TOO_MANY_PHOTOS", "No máximo 3 fotos por pedido.")
	case errors.Is(err, photos.ErrNotFound):
		Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Foto não encontrada")
	case errors.Is(err, photos.ErrImage):
		Problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
	case errors.Is(err, ordering.ErrNotFound):
		Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Pedido não encontrado")
	case errors.Is(err, retention.ErrNotFound):
		Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Cliente não encontrado")
	case errors.Is(err, retention.ErrInProgress):
		Problem(w, r, http.StatusConflict, "CUSTOMER_HAS_ORDERS", "Este cliente tem pedido em andamento. Conclua, recuse ou cancele antes de apagar os dados.")
	case errors.Is(err, ordering.ErrState):
		Problem(w, r, http.StatusConflict, "INVALID_STATE", "O pedido já mudou de situação. Atualize a lista.")
	case errors.Is(err, ordering.ErrAgreement):
		Problem(w, r, http.StatusConflict, "VALUE_NOT_AGREED", "Combine com o cliente o valor dos itens a calcular, informe o valor fechado e marque a confirmação.")
	default:
		s.CatalogError(w, r, err)
	}
}
