package usuario

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/httpapi/comum"
)

// fillPhotos gives the customer's menu the shop's product photos, at the
// addresses of the public shop (which serve only what is on offer).
func (s *server) fillPhotos(r *http.Request, tx pgx.Tx, into *map[string]string) error {
	var slug string
	if err := tx.QueryRow(r.Context(), `SELECT slug FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&slug); err != nil {
		return err
	}
	have, err := comum.ProductPhotos(r, tx)
	if err != nil {
		return err
	}
	*into = map[string]string{}
	for id, at := range have {
		(*into)[id] = comum.ProductPhotoURL(slug, id, at)
	}
	return nil
}
