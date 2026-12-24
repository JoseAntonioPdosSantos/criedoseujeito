package admin

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/org"
	"criedoseujeito/api/internal/safety"
)

// People, their companies and shops, how many shops they may answer for, and the franchise networks (decision 0043).
// Reading is for anyone of the trust center, with addresses and numbers masked; deciding is for an administrator,
// always with a reason and an audit line.

func (s *server) orgError(w http.ResponseWriter, r *http.Request, err error) {
	var p *org.Problem
	switch {
	case errors.As(err, &p):
		s.FieldProblem(w, r, p.Field, p.Message)
	case errors.Is(err, org.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	default:
		s.Fail(w, r, err)
	}
}

// read runs a reading with the platform's role and answers with what it gave.
func (s *server) orgRead(w http.ResponseWriter, r *http.Request, fn func(pgx.Tx) (any, error)) {
	var out any
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) (err error) {
		out, err = fn(tx)
		return err
	}); err != nil {
		s.orgError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// decide runs a decision, signed by the administrator.
func (s *server) orgDecide(w http.ResponseWriter, r *http.Request, a identity.Admin, fn func(pgx.Tx, org.Actor) error) {
	actor := org.Actor{UserID: a.UserID, Email: a.Email, RequestID: comum.Info(r).ID}
	if err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error { return fn(tx, actor) }); err != nil {
		s.orgError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) orgSearch(w http.ResponseWriter, r *http.Request, _ identity.Admin) {
	q := r.URL.Query().Get("q")
	if len(q) > 120 {
		q = q[:120]
	}
	s.orgRead(w, r, func(tx pgx.Tx) (any, error) { return org.Search(r.Context(), tx, q) })
}

func (s *server) orgPerson(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	s.orgRead(w, r, func(tx pgx.Tx) (any, error) {
		out, err := org.MapOf(r.Context(), tx, id)
		if err != nil {
			return nil, err
		}
		// Who looked at whom is kept, like the decisions.
		return out, safety.Record(r.Context(), tx, a.UserID, "", "person.viewed", id, "", comum.Info(r).ID, nil)
	})
}

func (s *server) orgPending(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	role, err := s.adminRole(r, a)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.orgRead(w, r, func(tx pgx.Tx) (any, error) {
		requests, err := org.Requests(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		networks, err := org.AllNetworks(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		limits, limitsVersion, err := org.CurrentLimits(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		tiers, tiersVersion, err := org.CurrentTiers(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		return map[string]any{"role": role, "requests": requests, "networks": networks, "limits": limits, "limitsVersion": limitsVersion,
			"discounts": tiers, "discountsVersion": tiersVersion}, nil
	})
}

func (s *server) orgSaveLimits(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		org.Limits
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.orgDecide(w, r, a, func(tx pgx.Tx, actor org.Actor) error {
		return org.SaveLimits(r.Context(), tx, actor, in.Limits, in.Reason)
	})
}

func (s *server) orgSaveDiscounts(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Tiers []org.Tier `json:"tiers"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.orgDecide(w, r, a, func(tx pgx.Tx, actor org.Actor) error { return org.SaveTiers(r.Context(), tx, actor, in.Tiers) })
}

func (s *server) orgGrant(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in struct {
		Max    int    `json:"max"`
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.orgDecide(w, r, a, func(tx pgx.Tx, actor org.Actor) error {
		return org.Grant(r.Context(), tx, actor, id, in.Max, in.Reason)
	})
}

func (s *server) orgRefuse(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in struct {
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.orgDecide(w, r, a, func(tx pgx.Tx, actor org.Actor) error { return org.Refuse(r.Context(), tx, actor, id, in.Reason) })
}

func (s *server) orgDecideNetwork(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	var in struct {
		Status string `json:"status"`
		Reason string `json:"reason"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.orgDecide(w, r, a, func(tx pgx.Tx, actor org.Actor) error {
		return org.DecideNetwork(r.Context(), tx, actor, id, in.Status, in.Reason)
	})
}
