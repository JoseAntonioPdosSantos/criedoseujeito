package usuario

import (
	"errors"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/pricing"
)

// publicReady is what the customer of a link can reserve now.
func (s *server) publicReady(w http.ResponseWriter, r *http.Request) {
	out := struct {
		Open bool `json:"open"`
		// Selling is whether today's sales are open, even with nothing left.
		Selling bool   `json:"selling"`
		Closes  string `json:"closes"`
		// ClosesAt is Closes as an instant, to show in the customer's zone.
		ClosesAt *time.Time            `json:"closesAt"`
		Items    []ordering.ReadyStock `json:"items"`
		Notice   string                `json:"allergenNotice"`
	}{Items: []ordering.ReadyStock{}, Notice: pricing.CrossContact}
	// What is ready-made is not judged by the engine: with a choice for someone, none of it is offered.
	if r.Header.Get(choosingHeader) != "" {
		comum.WriteJSON(w, http.StatusOK, out)
		return
	}
	err := s.Links.Within(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, _ attendance.Customer) error {
		now := time.Now()
		day, err := ordering.Today(r.Context(), tx, now)
		if err != nil || !day.Selling(now) {
			return err
		}
		stock, err := ordering.Stock(r.Context(), tx, now)
		if err != nil {
			return err
		}
		out.Closes, out.ClosesAt, out.Selling = day.Closes, day.ClosesAt(), true
		for _, item := range stock {
			if item.Left > 0 {
				// Only what is left is the customer's business.
				item.Quantity, item.Reserved = 0, 0
				out.Items = append(out.Items, item)
			}
		}
		out.Open = len(out.Items) > 0
		return nil
	})
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) reserveReady(w http.ResponseWriter, r *http.Request) {
	var in ordering.ReadyRequest
	if !comum.Decode(w, r, &in) {
		return
	}
	if r.Header.Get(choosingHeader) != "" {
		giftUnavailable(w, r)
		return
	}
	token := comum.CustomerToken(r)
	if !s.byOrder.Allow(token) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	var order ordering.Order
	var created bool
	var customer attendance.Customer
	var tenantID string
	err := s.Links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) (err error) {
		customer = c
		if err := tx.QueryRow(r.Context(), `SELECT nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&tenantID); err != nil {
			return err
		}
		order, created, err = ordering.Reserve(r.Context(), tx, c.LinkID, c.Phone, r.Header.Get("Idempotency-Key"), in, time.Now())
		if err == nil && c.Preview {
			return errSimulated // takes nothing from the stock
		}
		return err
	})
	if errors.Is(err, errSimulated) {
		writeSimulated(w, customer.ShopName, order)
		return
	}
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	comum.Info(r).TenantID = tenantID
	status := http.StatusOK
	if created {
		status = http.StatusCreated
		s.Notify(r, tenantID, customer.Phone, ordering.Message(customer.ShopName, order))
	}
	comum.WriteJSON(w, status, forCustomer(order))
}
