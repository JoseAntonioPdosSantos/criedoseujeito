package httpapi

import (
	"errors"
	"fmt"
	"io"
	"net/http"
	"slices"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/product"
)

// The photo of a product (decision 0022). The shop sends it from the panel; it
// is checked by what it contains, shrunk and written again as JPEG, and shown on
// the public shop and in the customer's menu. One photo per product.

func productPhotoURL(slug, id string, at int64) string {
	return "/api/v1/public/shops/" + slug + "/products/" + id + "/photo?v=" + strconv.FormatInt(at, 10)
}

// productPhotos tells which products have a photo and when it last changed.
func productPhotos(r *http.Request, tx pgx.Tx) (map[string]int64, error) {
	rows, err := tx.Query(r.Context(), `SELECT product_id, extract(epoch FROM updated_at)::bigint FROM product_image WHERE state = 'published'`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]int64{}
	for rows.Next() {
		var id string
		var at int64
		if err := rows.Scan(&id, &at); err != nil {
			return nil, err
		}
		out[id] = at
	}
	return out, rows.Err()
}

func (s *server) putProductPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	id := r.PathValue("id")
	if !s.byProductPhoto.Allow(p.TenantID) {
		tooMany(w, r, "Muitas fotos enviadas. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	jpeg, width, height, err := photos.Card(data)
	if err != nil {
		problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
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
		cur, err := plans.Of(r.Context(), s.pool, p.TenantID)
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
		s.fail(w, r, err)
	case missing:
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Produto não encontrado")
	case full:
		problem(w, r, http.StatusUnprocessableEntity, "PLAN_LIMIT", fmt.Sprintf("O seu plano permite até %d fotos de produtos e modelos. Troque uma foto que já existe, remova outra ou fale com a plataforma.", limit))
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
		s.fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// getProductPhoto is the shop's own view of a photo: the draft if there is one,
// whether or not the product is published yet.
func (s *server) getProductPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var content []byte
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		content, err = readProductPhoto(r, tx, r.PathValue("id"), true)
		return err
	})
	s.sendProductPhoto(w, r, content, err)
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
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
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

// storefrontPhoto is the photo on the public shop: only of a product the shop
// offers today.
func (s *server) storefrontPhoto(w http.ResponseWriter, r *http.Request) {
	tenantID, ok := s.storefrontTenantWith(w, r, s.byStoreAsset)
	if !ok {
		return
	}
	var content []byte
	err := db.WithTenant(r.Context(), s.pool, tenantID, func(tx pgx.Tx) error {
		v, err := catalog.Published(r.Context(), tx)
		if err != nil {
			return err
		}
		if !photoOnOffer(v.Document.Offered().ProductTypes, r.PathValue("id")) {
			return errNoPhoto
		}
		content, err = readProductPhoto(r, tx, r.PathValue("id"), false)
		return err
	})
	s.sendProductPhoto(w, r, content, err)
}

var errNoPhoto = errors.New("no photo")

func readProductPhoto(r *http.Request, tx pgx.Tx, id string, draft bool) ([]byte, error) {
	var content []byte
	err := tx.QueryRow(r.Context(), `SELECT content FROM product_image WHERE product_id = $1 AND (state = 'published' OR $2)
		ORDER BY state LIMIT 1`, id, draft).Scan(&content)
	if errors.Is(err, pgx.ErrNoRows) || (err == nil && len(content) == 0) {
		return nil, errNoPhoto
	}
	return content, err
}

func (s *server) sendProductPhoto(w http.ResponseWriter, r *http.Request, content []byte, err error) {
	switch {
	case errors.Is(err, errNoPhoto), errors.Is(err, catalog.ErrNotPublished):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	case err != nil:
		s.fail(w, r, err)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "image/jpeg")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Content-Security-Policy", "default-src 'none'; sandbox")
	// The address carries the time of the last change, so a new photo is a new address.
	h.Set("Cache-Control", "public, max-age=86400")
	h.Set("Content-Length", strconv.Itoa(len(content)))
	_, _ = w.Write(content)
}

func hasProduct(types []product.Type, id string) bool {
	for _, t := range types {
		if t.ID == id {
			return true
		}
	}
	return false
}

// photoKey splits the key of a photo (decision 0031): "product", "product.preset"
// or "product.preset.N" with N from 2 to 5 (the extras of a preset).
func photoKey(key string) (productID, presetID string, extra bool, ok bool) {
	parts := strings.Split(key, ".")
	switch len(parts) {
	case 1:
		return parts[0], "", false, true
	case 2:
		return parts[0], parts[1], false, true
	case 3:
		n, err := strconv.Atoi(parts[2])
		return parts[0], parts[1], true, err == nil && n >= 2 && n <= product.MaxPresetPhotos
	}
	return "", "", false, false
}

// hasPhotoTarget says whether a photo key points at something the shop has: the
// product, or a preset of it.
func hasPhotoTarget(types []product.Type, key string) bool {
	productID, presetID, _, ok := photoKey(key)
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

// photoOnOffer says whether the public shop may show a photo: the product is on
// offer and, for a preset, the preset is one the customer is offered today.
func photoOnOffer(types []product.Type, key string) bool {
	productID, presetID, _, ok := photoKey(key)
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
		return slices.ContainsFunc(t.Presets, func(p product.Preset) bool { return p.ID == presetID })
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

// fillPhotos gives the customer's menu the shop's product photos, at the
// addresses of the public shop (which serve only what is on offer).
func (s *server) fillPhotos(r *http.Request, tx pgx.Tx, into *map[string]string) error {
	var slug string
	if err := tx.QueryRow(r.Context(), `SELECT slug FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&slug); err != nil {
		return err
	}
	have, err := productPhotos(r, tx)
	if err != nil {
		return err
	}
	*into = map[string]string{}
	for id, at := range have {
		(*into)[id] = productPhotoURL(slug, id, at)
	}
	return nil
}
