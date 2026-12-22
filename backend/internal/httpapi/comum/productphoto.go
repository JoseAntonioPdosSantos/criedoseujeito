package comum

import (
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// The photo of a product (decision 0022). The shop sends it from the panel; it
// is checked by what it contains, shrunk and written again as JPEG, and shown on
// the public shop and in the customer's menu. One photo per product.

func ProductPhotoURL(slug, id string, at int64) string {
	return "/api/v1/public/shops/" + slug + "/products/" + id + "/photo?v=" + strconv.FormatInt(at, 10)
}

// ProductPhotos tells which products have a photo and when it last changed.
func ProductPhotos(r *http.Request, tx pgx.Tx) (map[string]int64, error) {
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

var ErrNoPhoto = errors.New("no photo")

func ReadProductPhoto(r *http.Request, tx pgx.Tx, id string, draft bool) ([]byte, error) {
	var content []byte
	err := tx.QueryRow(r.Context(), `SELECT content FROM product_image WHERE product_id = $1 AND (state = 'published' OR $2)
		ORDER BY state LIMIT 1`, id, draft).Scan(&content)
	if errors.Is(err, pgx.ErrNoRows) || (err == nil && len(content) == 0) {
		return nil, ErrNoPhoto
	}
	return content, err
}

func (s *Server) SendProductPhoto(w http.ResponseWriter, r *http.Request, content []byte, err error) {
	switch {
	case errors.Is(err, ErrNoPhoto), errors.Is(err, catalog.ErrNotPublished):
		Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	case err != nil:
		s.Fail(w, r, err)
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

// PhotoKey splits the key of a photo (decision 0031): "product", "product.preset"
// or "product.preset.N" with N from 2 to 5 (the extras of a preset).
func PhotoKey(key string) (productID, presetID string, extra bool, ok bool) {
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

// PhotoOnOffer says whether the public shop may show a photo: the product is on
// offer and, for a preset, the preset is one the customer is offered today.
func PhotoOnOffer(types []product.Type, key string) bool {
	productID, presetID, _, ok := PhotoKey(key)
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
