package loja

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
)

// storefrontPhoto is the photo on the public shop: only of a product the shop
// offers today.
func (s *server) storefrontPhoto(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := s.storefrontTenantWith(w, r, s.byStoreAsset)
	if !ok {
		return
	}
	var content []byte
	err := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error {
		v, err := catalog.Published(r.Context(), tx)
		if err != nil {
			return err
		}
		if !comum.PhotoOnOffer(v.Document.Offered().ProductTypes, r.PathValue("id")) {
			return comum.ErrNoPhoto
		}
		content, err = comum.ReadProductPhoto(r, tx, r.PathValue("id"), false)
		return err
	})
	s.SendProductPhoto(w, r, content, err)
}
