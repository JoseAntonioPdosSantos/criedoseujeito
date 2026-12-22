package painel

import (
	"fmt"
	"io"
	"net/http"
	"strconv"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/product"
)

func (s *server) putProductPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	id := r.PathValue("id")
	if !s.byProductPhoto.Allow(p.TenantID) {
		comum.TooMany(w, r, "Muitas fotos enviadas. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		comum.Problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	jpeg, width, height, err := photos.Card(data)
	if err != nil {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
		return
	}
	var missing, full bool
	var limit int
	err = s.shopTx(r, p, "PRODUCT_PHOTO", func(tx pgx.Tx) error {
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		if !hasPhotoTarget(draft.Document.ProductTypes, id) {
			missing = true
			return nil
		}
		// The plan limits how many products have a photo. Replacing the photo a product
		// already has is always allowed, even for a shop above the limit.
		cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
		if err != nil {
			return err
		}
		var n int
		var has bool
		if err := tx.QueryRow(r.Context(), `SELECT count(DISTINCT product_id) FILTER (WHERE content <> ''::bytea), coalesce(bool_or(product_id = $1) FILTER (WHERE content <> ''::bytea), false) FROM product_image`, id).Scan(&n, &has); err != nil {
			return err
		}
		if !has && n >= cur.Limits.MaxProductPhotos {
			full = true
			limit = cur.Limits.MaxProductPhotos
			return nil
		}
		_, err = tx.Exec(r.Context(), `
			INSERT INTO product_image (tenant_id, product_id, state, content, width, height)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'draft', $2, $3, $4)
			ON CONFLICT (tenant_id, product_id, state) DO UPDATE
			SET content = excluded.content, width = excluded.width, height = excluded.height, updated_at = now()`,
			id, jpeg, width, height)
		return err
	})
	switch {
	case err != nil:
		s.Fail(w, r, err)
	case missing:
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Produto não encontrado")
	case full:
		comum.Problem(w, r, http.StatusUnprocessableEntity, "PLAN_LIMIT", fmt.Sprintf("O seu plano permite até %d fotos de produtos e modelos. Troque uma foto que já existe, remova outra ou fale com a plataforma.", limit))
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) deleteProductPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "PRODUCT_PHOTO_REMOVED", func(tx pgx.Tx) error {
		// The draft goes at once; a published photo is only marked, and leaves with the publication.
		id := r.PathValue("id")
		if _, err := tx.Exec(r.Context(), `DELETE FROM product_image WHERE product_id = $1 AND state = 'draft'`, id); err != nil {
			return err
		}
		_, err := tx.Exec(r.Context(), `
			INSERT INTO product_image (tenant_id, product_id, state, content, width, height)
			SELECT nullif(current_setting('app.tenant_id', true), '')::uuid, product_id, 'draft', ''::bytea, 0, 0 FROM product_image
			WHERE product_id = $1 AND state = 'published'`, id)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// getProductPhoto is the shop's own view of a photo: the draft if there is one,
// whether or not the product is published yet.
func (s *server) getProductPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var content []byte
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		content, err = comum.ReadProductPhoto(r, tx, r.PathValue("id"), true)
		return err
	})
	s.SendProductPhoto(w, r, content, err)
}

// photoState is what the shop's own page needs of each product's photo.
type photoState struct {
	URL     string `json:"url,omitempty"` // the photo the shop sees: the draft, else the published one
	Draft   bool   `json:"draft"`         // differs from what customers see
	Removed bool   `json:"removed"`       // the draft takes the photo away
}

// storefrontEdit tells the shop's own page whose it is and what is in draft.
func (s *server) storefrontEdit(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := struct {
		Slug   string                `json:"slug"`
		Photos map[string]photoState `json:"photos"`
	}{Photos: map[string]photoState{}}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		if err := tx.QueryRow(r.Context(), `SELECT slug FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&out.Slug); err != nil {
			return err
		}
		rows, err := tx.Query(r.Context(), `SELECT product_id, state, octet_length(content) = 0, extract(epoch FROM updated_at)::bigint FROM product_image ORDER BY state`)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var id, state string
			var empty bool
			var at int64
			if err := rows.Scan(&id, &state, &empty, &at); err != nil {
				return err
			}
			st := out.Photos[id]
			if state == "published" {
				st.URL = "/api/v1/shop/products/" + id + "/photo?v=" + strconv.FormatInt(at, 10)
			} else { // 'draft' sorts first
				st.Draft, st.Removed = true, empty
				if !empty {
					st.URL = "/api/v1/shop/products/" + id + "/photo?v=" + strconv.FormatInt(at, 10)
				}
			}
			out.Photos[id] = st
		}
		return rows.Err()
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// promotePhotos makes the draft photos the published ones, with the catalogue.
func promotePhotos(r *http.Request, tx pgx.Tx) error {
	for _, q := range []string{
		`DELETE FROM product_image p USING product_image d
		 WHERE p.state = 'published' AND d.state = 'draft' AND p.product_id = d.product_id AND p.tenant_id = d.tenant_id`,
		`UPDATE product_image SET state = 'published', updated_at = now() WHERE state = 'draft' AND octet_length(content) > 0`,
		`DELETE FROM product_image WHERE state = 'draft'`,
	} {
		if _, err := tx.Exec(r.Context(), q); err != nil {
			return err
		}
	}
	return nil
}

func hasProduct(types []product.Type, id string) bool {
	for _, t := range types {
		if t.ID == id {
			return true
		}
	}
	return false
}

// hasPhotoTarget says whether a photo key points at something the shop has: the
// product, or a preset of it.
func hasPhotoTarget(types []product.Type, key string) bool {
	productID, presetID, _, ok := comum.PhotoKey(key)
	if !ok {
		return false
	}
	for _, t := range types {
		if t.ID != productID {
			continue
		}
		if presetID == "" {
			return true
		}
		_, found := t.Preset(presetID)
		return found
	}
	return false
}

// prunePhotos removes the photos of presets (and products) that are not in the
// document any more, so they do not keep taking the plan's photos. state is the
// kind of rows to look at: the draft ones when the draft is saved, all of them
// when a catalogue is published.
func prunePhotos(r *http.Request, tx pgx.Tx, d catalog.Document, states ...string) error {
	rows, err := tx.Query(r.Context(), `SELECT DISTINCT product_id FROM product_image WHERE state = ANY($1)`, states)
	if err != nil {
		return err
	}
	var gone []string
	for rows.Next() {
		var key string
		if err := rows.Scan(&key); err != nil {
			rows.Close()
			return err
		}
		if !hasPhotoTarget(d.ProductTypes, key) {
			gone = append(gone, key)
		}
	}
	rows.Close()
	if err := rows.Err(); err != nil || len(gone) == 0 {
		return err
	}
	_, err = tx.Exec(r.Context(), `DELETE FROM product_image WHERE product_id = ANY($1) AND state = ANY($2)`, gone, states)
	return err
}
