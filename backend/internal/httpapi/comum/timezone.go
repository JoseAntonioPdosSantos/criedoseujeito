package comum

import (
	"net/http"

	"criedoseujeito/api/internal/clock"
)

// Each person's time zone (decision 0039). Times are stored as instants; this only says how to show them.

type timezoneRequest struct {
	Timezone string `json:"timezone"`
	// OnlyIfUnset is how a screen reports the device's zone without overriding what the person chose.
	OnlyIfUnset bool `json:"onlyIfUnset"`
}

// SaveTimezone writes the zone of one row of table, which is a constant of this file, and answers the one in force.
func (s *Server) SaveTimezone(w http.ResponseWriter, r *http.Request, table, id string) {
	var in timezoneRequest
	if !Decode(w, r, &in) {
		return
	}
	if !clock.ValidZone(in.Timezone) {
		s.FieldProblem(w, r, "timezone", "Fuso horário desconhecido.")
		return
	}
	var zone string
	err := s.Pool.QueryRow(r.Context(), `
		UPDATE `+table+` SET timezone = CASE WHEN $3 AND timezone <> '' THEN timezone ELSE $2 END
		WHERE id = $1 RETURNING timezone`, id, in.Timezone, in.OnlyIfUnset).Scan(&zone)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	WriteJSON(w, http.StatusOK, map[string]string{"timezone": zone})
}
