// The person's own space (decision 0057): the @, the orders of every shop and the open sessions. Which shops
// are read comes from the account's proven ties, never from the request, and each shop is read inside its own
// tenant. No order is ever reported as paid: the platform does not receive the payment.
package usuario

import (
	"cmp"
	"encoding/base64"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/account"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
)

const ordersPerPage = 10

func (s *server) accountHandle(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok || !s.On(w, r, containment.Space) {
		return
	}
	var in struct {
		Handle string
		// Permanent is the person saying they know it cannot be changed or removed.
		Permanent bool
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	// For good, so a link that may have been forwarded is not enough.
	if !a.AllShops {
		needCode(w, r)
		return
	}
	if !in.Permanent {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "CONFIRMATION_REQUIRED", "Confirme que você sabe que o @ não poderá ser mudado nem removido.")
		return
	}
	if !s.byHandle.Allow(a.ID) || !s.byHandleIP.Allow(comum.ClientIP(r)) {
		w.Header().Set("Retry-After", "3600")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde um pouco e tente de novo.")
		return
	}
	handle, err := s.Accounts.SetHandle(r.Context(), a.ID, in.Handle)
	switch {
	case errors.Is(err, account.ErrBadHandle):
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR",
			"Use de 3 a 20 letras sem acento, números, ponto ou sublinhado, começando por uma letra.")
	case errors.Is(err, account.ErrHandleUnavailable):
		comum.Problem(w, r, http.StatusConflict, "HANDLE_UNAVAILABLE", "Este @ não está disponível. Escolha outro.")
	case errors.Is(err, account.ErrHandlePermanent):
		comum.Problem(w, r, http.StatusConflict, "HANDLE_PERMANENT", "O seu @ é permanente e não pode ser mudado.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		s.Record(r, a.ID, "handle.set", true)
		comum.WriteJSON(w, http.StatusOK, map[string]string{"handle": handle})
	}
}

// orderValue is what an order is worth as far as the platform knows. Kind is "confirmado" only when the shop
// accepted it and nothing in it is still to be weighed or calculated; otherwise it is "estimado".
type orderValue struct {
	Kind         string `json:"kind"`
	Cents        int64  `json:"cents"`
	FloorCents   int64  `json:"floorCents"`
	CeilingCents int64  `json:"ceilingCents"`
	Partial      bool   `json:"partial"`
}

func valueOf(o ordering.Order) orderValue {
	v := orderValue{"estimado", o.TotalCents, o.FloorCents, o.CeilingCents, o.Partial}
	if o.Status == ordering.Confirmed && !o.Partial && o.CeilingCents <= o.TotalCents {
		v.Kind = "confirmado"
	}
	return v
}

type orderShop struct {
	Slug      string `json:"slug"`
	Name      string `json:"name"`
	Available bool   `json:"available"`
}

type orderSummary struct {
	Shop      orderShop  `json:"shop"`
	Protocol  string     `json:"protocol"`
	Status    string     `json:"status"`
	CreatedAt time.Time  `json:"createdAt"`
	Day       string     `json:"day"`
	Window    string     `json:"window"`
	StartsAt  *time.Time `json:"startsAt"`
	EndsAt    *time.Time `json:"endsAt"`
	Delivery  bool       `json:"delivery"`
	Titles    []string   `json:"titles"`
	Value     orderValue `json:"value"`
}

func summaryOf(b account.Bond, o ordering.Order) orderSummary {
	out := orderSummary{Shop: orderShop{b.Slug, b.Name, b.Available}, Protocol: o.Protocol, Status: o.Status, CreatedAt: o.CreatedAt,
		Day: o.Day, Window: o.Window, StartsAt: o.StartsAt, EndsAt: o.EndsAt, Delivery: o.Snapshot.Selection.Delivery,
		Titles: []string{}, Value: valueOf(o)}
	for _, e := range o.Snapshot.Extras {
		out.Titles = append(out.Titles, e.Title)
	}
	for _, l := range o.Ready {
		out.Titles = append(out.Titles, cmp.Or(l.Name, "Item"))
	}
	return out
}

// The cursor only says where the last page ended. It opens nothing: the shops are found again from the account.
func cursorOf(o ordering.Order) string {
	return base64.RawURLEncoding.EncodeToString([]byte(strconv.FormatInt(o.CreatedAt.UnixMicro(), 10) + " " + o.ID))
}

func readCursor(text string) (time.Time, string, bool) {
	if text == "" {
		return time.Date(9999, 1, 1, 0, 0, 0, 0, time.UTC), "", true
	}
	raw, err := base64.RawURLEncoding.DecodeString(text)
	at, id, found := strings.Cut(string(raw), " ")
	n, errN := strconv.ParseInt(at, 10, 64)
	if err != nil || errN != nil || !found || len(id) != 36 || strings.Trim(id, "0123456789abcdef-") != "" {
		return time.Time{}, "", false
	}
	return time.UnixMicro(n), id, true
}

func (s *server) accountOrders(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	q := r.URL.Query()
	status, only := q.Get("status"), q.Get("shop")
	before, beforeID, ok := readCursor(q.Get("cursor"))
	if !ok || !slices.Contains([]string{"", ordering.Sent, ordering.Confirmed, ordering.Refused, ordering.Cancelled, ordering.Expired}, status) {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Filtro inválido")
		return
	}
	bonds, err := s.Accounts.Bonds(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	type found struct {
		bond  account.Bond
		order ordering.Order
	}
	var all []found
	now := time.Now()
	for _, b := range bonds {
		if !a.Sees(b.TenantID) || only != "" && b.Slug != only {
			continue
		}
		err := db.WithTenant(r.Context(), s.Pool, b.TenantID, func(tx pgx.Tx) error {
			// One more than a page from each shop tells whether there is a next one.
			orders, err := ordering.HistoryOfLink(r.Context(), tx, b.LinkID, status, before, beforeID, ordersPerPage+1, now)
			for _, o := range orders {
				all = append(all, found{b, o})
			}
			return err
		})
		if err != nil {
			s.Fail(w, r, err)
			return
		}
	}
	slices.SortFunc(all, func(a, b found) int {
		return cmp.Or(b.order.CreatedAt.Compare(a.order.CreatedAt), strings.Compare(b.order.ID, a.order.ID))
	})
	out := struct {
		Orders []orderSummary `json:"orders"`
		Next   string         `json:"next"`
	}{Orders: []orderSummary{}}
	if len(all) > ordersPerPage {
		all = all[:ordersPerPage]
		out.Next = cursorOf(all[len(all)-1].order)
	}
	for _, f := range all {
		out.Orders = append(out.Orders, summaryOf(f.bond, f.order))
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) accountOrder(w http.ResponseWriter, r *http.Request) {
	a, _, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	// One answer for every order that is not the person's: another's, another shop's or one that does not exist.
	missing := func() { comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Pedido não encontrado") }
	bonds, err := s.Accounts.Bonds(r.Context(), a.ID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	i := slices.IndexFunc(bonds, func(b account.Bond) bool { return b.Slug == r.PathValue("shop") && a.Sees(b.TenantID) })
	if i < 0 {
		missing()
		return
	}
	var order ordering.Order
	var decided *time.Time
	err = db.WithTenant(r.Context(), s.Pool, bonds[i].TenantID, func(tx pgx.Tx) (err error) {
		order, decided, err = ordering.OfProtocol(r.Context(), tx, bonds[i].LinkID, r.PathValue("protocol"), time.Now())
		return err
	})
	if errors.Is(err, ordering.ErrNotFound) {
		missing()
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	full := forCustomer(order)
	out := struct {
		orderSummary
		DecidedAt *time.Time    `json:"decidedAt"`
		Note      string        `json:"note"`
		Zone      string        `json:"zone"`
		Items     []orderedItem `json:"items"`
		Ready     []readyItem   `json:"ready"`
		Erased    bool          `json:"erased"`
		// What the person wrote is shown only to who entered with the password: a link can be forwarded.
		Private     bool   `json:"private"`
		Address     string `json:"address"`
		CakeMessage string `json:"cakeMessage"`
		Notes       string `json:"notes"`
		Repeatable  bool   `json:"repeatable"`
	}{orderSummary: summaryOf(bonds[i], order), DecidedAt: decided, Note: order.Note, Zone: order.Snapshot.Zone,
		Items: full.Items, Ready: []readyItem{}, Erased: order.Erased, Private: a.Via != account.ViaPassword,
		Repeatable: bonds[i].Available && (len(full.Ready) > 0 || len(full.Lines) > 0 && len(full.Lines) == len(full.Items))}
	for _, l := range full.Ready {
		out.Ready = append(out.Ready, readyItem{cmp.Or(l.Name, "Item"), l.Quantity})
	}
	if !out.Private {
		out.Address, out.CakeMessage, out.Notes = full.Address, full.CakeMessage, full.Notes
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

type readyItem struct {
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
}

func (s *server) accountSessions(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	list, err := s.Accounts.Sessions(r.Context(), a.ID, token)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"sessions": list})
}

func (s *server) accountEndSessions(w http.ResponseWriter, r *http.Request) {
	a, token, ok := s.accountOf(w, r)
	if !ok {
		return
	}
	if err := s.Accounts.EndOtherSessions(r.Context(), a, token, comum.CustomerToken(r)); err != nil {
		s.Fail(w, r, err)
		return
	}
	s.Record(r, a.ID, "sessions.end", true)
	w.WriteHeader(http.StatusNoContent)
}
