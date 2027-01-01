package usuario

// The person's side of the requests for a quote (decision 0071) and the party plans (decision 0072).

import (
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/events"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/rfq"
)

func (s *server) quoteRoutes(mux comum.Mux) {
	quotes := func(h fullHandler) http.HandlerFunc { return s.flagged(feature.RFQ, h) }
	mux.HandleFunc("GET /api/v1/account/quotes", quotes(s.quoteList))
	mux.HandleFunc("POST /api/v1/account/quotes", quotes(s.quoteCreate))
	mux.HandleFunc("POST /api/v1/account/quotes/{id}/publish", quotes(s.quotePublish))
	mux.HandleFunc("POST /api/v1/account/quotes/{id}/accept", quotes(s.quoteAccept))
	mux.HandleFunc("DELETE /api/v1/account/quotes/{id}", quotes(s.quoteClose))
	plans := func(h fullHandler) http.HandlerFunc { return s.flagged(feature.Events, h) }
	mux.HandleFunc("GET /api/v1/account/parties", plans(s.eventList))
	mux.HandleFunc("PUT /api/v1/account/parties", plans(s.eventSave))
	mux.HandleFunc("GET /api/v1/account/parties/{id}", plans(s.eventShow))
	mux.HandleFunc("DELETE /api/v1/account/parties/{id}", plans(s.eventRemove))
}

func (s *server) quoteError(w http.ResponseWriter, r *http.Request, err error) {
	var field *rfq.FieldError
	switch {
	case errors.As(err, &field):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", field.Message,
			map[string]string{"field": field.Field, "message": field.Message})
	case errors.Is(err, rfq.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, rfq.ErrState):
		comum.Problem(w, r, http.StatusConflict, "QUOTE_STATE", "Este pedido de orçamento mudou. Recarregue a página.")
	case errors.Is(err, rfq.ErrQuota):
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY", "Você chegou ao limite de pedidos de orçamento. Encerre algum ou tente amanhã.")
	case errors.Is(err, rfq.ErrConsent):
		comum.Problem(w, r, http.StatusConflict, "CONSENT_NEEDED", "Autorize o envio do seu nome e telefone à loja escolhida.")
	default:
		s.Fail(w, r, err)
	}
}

func (s *server) quoteList(w http.ResponseWriter, r *http.Request, a account.Account) {
	list, err := rfq.List(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"quotes": list})
}

func (s *server) quoteCreate(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in rfq.Request
	if !comum.Decode(w, r, &in) {
		return
	}
	id, err := rfq.Create(r.Context(), s.Pool, a.ID, in, time.Now())
	if err != nil {
		s.quoteError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, map[string]string{"id": id})
}

func (s *server) quotePublish(w http.ResponseWriter, r *http.Request, a account.Account) {
	s.done(w, r, rfq.Publish(r.Context(), s.Pool, a.ID, r.PathValue("id"), time.Now()), s.quoteError)
}

func (s *server) quoteAccept(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in struct {
		Offer        string
		ShareContact bool
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.done(w, r, rfq.Accept(r.Context(), s.Pool, a.ID, r.PathValue("id"), in.Offer, in.ShareContact), s.quoteError)
}

func (s *server) quoteClose(w http.ResponseWriter, r *http.Request, a account.Account) {
	s.done(w, r, rfq.Close(r.Context(), s.Pool, a.ID, r.PathValue("id")), s.quoteError)
}

func (s *server) eventError(w http.ResponseWriter, r *http.Request, err error) {
	var field *events.FieldError
	switch {
	case errors.As(err, &field):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", field.Message,
			map[string]string{"field": field.Field, "message": field.Message})
	case errors.Is(err, events.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, events.ErrStale):
		comum.Problem(w, r, http.StatusConflict, "VERSION_CONFLICT", "Isto mudou em outro lugar. Recarregue a página.")
	case errors.Is(err, events.ErrTooMany):
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY", "Você chegou ao limite. Apague algum antes.")
	default:
		s.Fail(w, r, err)
	}
}

func (s *server) eventList(w http.ResponseWriter, r *http.Request, a account.Account) {
	list, err := events.List(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"plans": list})
}

func (s *server) eventSave(w http.ResponseWriter, r *http.Request, a account.Account) {
	var in events.Plan
	if !comum.Decode(w, r, &in) {
		return
	}
	id, err := events.Save(r.Context(), s.Pool, a.ID, in)
	if err != nil {
		s.eventError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"id": id})
}

func (s *server) eventRemove(w http.ResponseWriter, r *http.Request, a account.Account) {
	s.done(w, r, events.Remove(r.Context(), s.Pool, a.ID, r.PathValue("id")), s.eventError)
}

// eventShow is a plan with where each item stands, read now from the order or the quote it is linked to, and what
// the search shows for the items without one.
func (s *server) eventShow(w http.ResponseWriter, r *http.Request, a account.Account) {
	list, err := events.List(r.Context(), s.Pool, a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	i := slices.IndexFunc(list, func(p events.Plan) bool { return p.ID == r.PathValue("id") })
	if i < 0 {
		s.eventError(w, r, events.ErrNotFound)
		return
	}
	plan := list[i]
	var quotes []rfq.Mine
	if feature.On(r.Context(), s.Pool, feature.RFQ) {
		if quotes, err = rfq.List(r.Context(), s.Pool, a.ID); err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	items, open := []events.Standing{}, []string{}
	for _, item := range plan.Items {
		st := events.Standing{Item: item, State: events.None}
		switch {
		case item.Protocol != "":
			err := s.orderOfMine(r, a, item.Shop, item.Protocol, func(_ pgx.Tx, _ account.Bond, o ordering.Order) error {
				st.State = map[string]string{ordering.Sent: events.Waiting, ordering.Confirmed: events.Confirmed}[o.Status]
				if st.State == "" {
					st.State = events.Dropped
				}
				value := o.TotalCents
				st.ValueCents, st.Partial = &value, o.Partial
				return nil
			})
			if err != nil && !errors.Is(err, ordering.ErrNotFound) {
				s.Fail(w, r, err)
				return
			}
		case item.QuoteID != "":
			j := slices.IndexFunc(quotes, func(q rfq.Mine) bool { return q.ID == item.QuoteID })
			if j >= 0 {
				st.State = events.Waiting
				for _, o := range quotes[j].Offers {
					if o.Status == "ACCEPTED" || o.Status == "CONFIRMED" || o.Status == "DECLINED" {
						value := o.PriceCents
						st.ValueCents, st.DeliveryCents = &value, o.DeliveryCents
						st.State = map[string]string{"ACCEPTED": events.Waiting, "CONFIRMED": events.Confirmed, "DECLINED": events.Dropped}[o.Status]
					}
				}
			}
		}
		if st.State == events.None {
			open = append(open, item.Category)
		}
		items = append(items, st)
	}
	suggestions, err := events.Suggest(r.Context(), s.Pool, plan.City, plan.UF, plan.Day, open, time.Now())
	if err != nil {
		// A date in the past or a city the search does not take leaves the plan readable.
		suggestions = map[string][]events.Suggestion{}
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"plan": plan, "items": items, "totals": events.Add(items), "suggestions": suggestions})
}
