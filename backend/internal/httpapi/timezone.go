package httpapi

import (
	"net/http"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/identity"
)

// Each person's time zone (decision 0039). Times are stored as instants; this only says how to show them.

type timezoneRequest struct {
	Timezone string `json:"timezone"`
	// OnlyIfUnset is how a screen reports the device's zone without overriding what the person chose.
	OnlyIfUnset bool `json:"onlyIfUnset"`
}

// saveTimezone writes the zone of one row of table, which is a constant of this file, and answers the one in force.
func (s *server) saveTimezone(w http.ResponseWriter, r *http.Request, table, id string) {
	var in timezoneRequest
	if !decode(w, r, &in) {
		return
	}
	if !clock.ValidZone(in.Timezone) {
		s.fieldProblem(w, r, "timezone", "Fuso horário desconhecido.")
		return
	}
	var zone string
	err := s.pool.QueryRow(r.Context(), `
		UPDATE `+table+` SET timezone = CASE WHEN $3 AND timezone <> '' THEN timezone ELSE $2 END
		WHERE id = $1 RETURNING timezone`, id, in.Timezone, in.OnlyIfUnset).Scan(&zone)
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"timezone": zone})
}

func (s *server) staffTimezone(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	s.saveTimezone(w, r, "app_user", p.UserID)
}

func (s *server) adminTimezone(w http.ResponseWriter, r *http.Request, a identity.Admin) {
	s.saveTimezone(w, r, "app_user", a.UserID)
}

func (s *server) accountTimezone(w http.ResponseWriter, r *http.Request) {
	if a, _, ok := s.accountOf(w, r); ok {
		s.saveTimezone(w, r, "customer_account", a.ID)
	}
}
