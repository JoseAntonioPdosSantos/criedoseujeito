package admin

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/guide"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

// The curation of the shop's guide (decision 0059). Any platform profile reads it; writing needs an editorial role,
// checked in internal/guide in the same transaction as the change.

// guideOn answers 404 while the guide is off, before anything else, and then asks for the administrator.
func (s *server) guideOn(next func(http.ResponseWriter, *http.Request, identity.Admin)) http.Handler {
	signed := s.admin(next)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		on, err := guide.On(r.Context(), s.Pool)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !on {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			return
		}
		signed.ServeHTTP(w, r)
	})
}

// curate runs fn as the actor, in the platform role, and answers what it returns (nil: 204).
func (s *server) curate(w http.ResponseWriter, r *http.Request, a identity.Admin, fn func(pgx.Tx, guide.Actor) (any, error)) {
	var out any
	err := db.PlatformTx(r.Context(), s.Pool, func(tx pgx.Tx) error {
		actor, err := guide.Who(r.Context(), tx, a.UserID, comum.Info(r).ID)
		if err != nil {
			return err
		}
		out, err = fn(tx, actor)
		return err
	})
	var field *guide.FieldError
	var state *guide.StateError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
	case errors.As(err, &state):
		comum.Problem(w, r, http.StatusConflict, "GUIDE_STATE", state.Message)
	case errors.Is(err, guide.ErrForbidden):
		comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Sua função não permite esta ação. Quem escreve não revisa nem publica.")
	case errors.Is(err, guide.ErrNotFound):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, guide.ErrChanged):
		comum.Problem(w, r, http.StatusConflict, "CONFLICT", "O rascunho mudou em outra tela. Abra-o de novo.")
	case err != nil:
		s.Fail(w, r, err)
	case out == nil:
		w.WriteHeader(http.StatusNoContent)
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

// guideHome is the curation's first screen. The e-mails of the administrators come from the application's role.
func (s *server) guideHome(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	type person struct {
		ID      string   `json:"id"`
		Email   string   `json:"email"`
		Profile string   `json:"profile"`
		Roles   []string `json:"roles"`
	}
	rows, err := s.Pool.Query(r.Context(), `SELECT p.user_id::text, u.email, p.role, ARRAY[]::text[] FROM platform_admin p JOIN app_user u ON u.id = p.user_id ORDER BY u.email`)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	people, err := pgx.CollectRows(rows, pgx.RowToStructByPos[person])
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		for i := range people {
			// Who does not manage the platform sees enough to tell colleagues apart, not their addresses.
			if actor.Profile != "ADMIN" && people[i].ID != actor.ID {
				people[i].Email = masked(people[i].Email)
			}
			who, err := guide.Who(r.Context(), tx, people[i].ID, "")
			if err != nil {
				return nil, err
			}
			people[i].Roles = who.Roles
		}
		sources, err := guide.Sources(r.Context(), tx, nil)
		if err != nil {
			return nil, err
		}
		topics, err := guide.Topics(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		feedback, err := guide.FeedbackList(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		monitor, err := guide.ReadMonitor(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		gaps, err := guide.Gaps(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		stats, err := guide.Stats(r.Context(), tx)
		if err != nil {
			return nil, err
		}
		return map[string]any{
			"me":     map[string]any{"id": actor.ID, "profile": actor.Profile, "roles": actor.Roles},
			"people": people, "sources": sources, "topics": topics, "feedback": feedback, "gaps": gaps, "stats": stats, "monitor": monitor,
		}, nil
	})
}

func (s *server) guideRoles(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Roles []string }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.SetRoles(r.Context(), tx, id, in.Roles)
	})
}

func (s *server) guideAddSource(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in guide.Source
	if !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		id, err := actor.AddSource(r.Context(), tx, in)
		return map[string]string{"id": id}, err
	})
}

func (s *server) guideCheckSource(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Verification, Status, Evidence string }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.CheckSource(r.Context(), tx, id, in.Verification, in.Status, in.Evidence)
	})
}

func (s *server) guideCreate(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Slug    string        `json:"slug"`
		Content guide.Content `json:"content"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		id, err := actor.Create(r.Context(), tx, in.Slug, in.Content)
		return map[string]string{"id": id}, err
	})
}

func (s *server) guideTopicRead(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, _ guide.Actor) (any, error) { return guide.Topic(r.Context(), tx, id, clock.Today()) })
}

func (s *server) guideSaveDraft(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct {
		Revision int           `json:"revision"`
		Content  guide.Content `json:"content"`
	}
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.SaveDraft(r.Context(), tx, id, in.Revision, in.Content)
	})
}

func (s *server) guideSubmit(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Revision int }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		version, err := actor.Submit(r.Context(), tx, id, in.Revision, clock.Today())
		return map[string]string{"id": version}, err
	})
}

// guideMove is a move over one version: review, publish, withdraw or restore.
func (s *server) guideMove(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Kind, Decision, Note, Reason, ChangeNote string }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	move := r.PathValue("move")
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		switch move {
		case "review":
			return nil, actor.Review(r.Context(), tx, id, in.Kind, in.Decision, in.Note)
		case "publish":
			return nil, actor.Publish(r.Context(), tx, id, clock.Today())
		case "withdraw":
			return nil, actor.Withdraw(r.Context(), tx, id, in.Reason)
		case "restore":
			version, err := actor.Restore(r.Context(), tx, id, in.ChangeNote, clock.Today())
			return map[string]string{"id": version}, err
		}
		return nil, guide.ErrNotFound
	})
}

func (s *server) guideTriage(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Note string }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.Triage(r.Context(), tx, id, in.Note)
	})
}

func (s *server) guideAddGap(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Scope, Note string }
	if !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.AddGap(r.Context(), tx, in.Scope, in.Note)
	})
}

func (s *server) guideCloseGap(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	id, ok := uuidPath(w, r, "id")
	if !ok {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) { return nil, actor.CloseGap(r.Context(), tx, id) })
}

// masked keeps the first two letters of an address.
func masked(email string) string {
	r := []rune(email)
	return string(r[:min(2, len(r))]) + "…"
}

func (s *server) guideMonitorReview(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	var in struct{ Status, Note string }
	id, ok := uuidPath(w, r, "id")
	if !ok || !comum.Decode(w, r, &in) {
		return
	}
	s.curate(w, r, a, func(tx pgx.Tx, actor guide.Actor) (any, error) {
		return nil, actor.ReviewMonitorItem(r.Context(), tx, id, in.Status, in.Note)
	})
}
