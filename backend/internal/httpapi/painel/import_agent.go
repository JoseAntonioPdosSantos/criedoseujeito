package painel

import (
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"slices"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/branding"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/importer"
	"criedoseujeito/api/internal/importkey"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/tenant"
)

// What an external agent does to set a shop up (decision 0037). The agent reads the Instagram and decides; the server
// only validates and writes, and only drafts. Everything the agent sends is data: text is stored as text, a photo comes
// as bytes (the server never fetches an address), and the shop is the key's, never the request's.

const (
	importSchemaVersion = 1
	// stagedPhotosMax bounds the photos waiting for a product, per shop.
	stagedPhotosMax = 100
	// stagedPhotoHours is how long a photo waits before it is removed.
	stagedPhotoHours = 24
	// importBody bounds a JSON body of the import routes.
	importBody = 1 << 20
)

func bearer(r *http.Request) string {
	h := r.Header.Get("Authorization")
	if len(h) > 7 && strings.EqualFold(h[:7], "bearer ") {
		return strings.TrimSpace(h[7:])
	}
	return ""
}

// agent opens a route to the holder of an import key, and to nobody else: a session cookie does not count here.
func (s *server) agent(next func(http.ResponseWriter, *http.Request, importkey.Principal)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		p, err := importkey.Authenticate(r.Context(), s.Pool, bearer(r))
		if errors.Is(err, importkey.ErrInvalid) {
			if !s.byImportFail.Allow(comum.ClientIP(r)) {
				w.Header().Set("Retry-After", "900")
				comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
				return
			}
			comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Chave de importação inválida, expirada ou revogada")
			return
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !s.byImport.Allow(p.KeyID) {
			w.Header().Set("Retry-After", "900")
			comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas chamadas com esta chave. Aguarde alguns minutos.")
			return
		}
		comum.Info(r).TenantID = p.TenantID
		next(w, r, p)
	})
}

// agentTx runs fn as the key's shop and records, in the shop's own log, that a key (not a person) did it.
func (s *server) agentTx(r *http.Request, p importkey.Principal, action string, fn func(pgx.Tx) error) error {
	return db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		if err := fn(tx); err != nil {
			return err
		}
		if action == "" {
			return nil
		}
		_, err := tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id, via_import_key)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, NULL, $1, $2, $3)`, action, comum.Info(r).ID, p.KeyID)
		return err
	})
}

// decodeStrict reads a JSON body and refuses a field it does not know: an agent that misspells one finds out at once.
func decodeStrict(w http.ResponseWriter, r *http.Request, v any) bool {
	if t, _, err := mime.ParseMediaType(r.Header.Get("Content-Type")); err != nil || t != "application/json" {
		comum.Problem(w, r, http.StatusUnsupportedMediaType, "VALIDATION_ERROR", "Envie application/json")
		return false
	}
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, importBody))
	dec.DisallowUnknownFields()
	if err := dec.Decode(v); err != nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Corpo inválido: "+err.Error())
		return false
	}
	return true
}

func (s *server) importCapabilities(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	cur, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	key, err := importkey.Current(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if key == nil { // revoked between the check at the door and now
		comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Chave de importação inválida, expirada ou revogada")
		return
	}
	var shop tenant.Settings
	var products, photoCount int
	categories := []string{}
	err = db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if shop, err = tenant.Get(r.Context(), tx); err != nil {
			return err
		}
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		products = len(draft.Document.ProductTypes)
		for _, t := range draft.Document.ProductTypes { // the draft already spells each category one way
			if t.Category != "" && !slices.Contains(categories, t.Category) {
				categories = append(categories, t.Category)
			}
		}
		slices.Sort(categories)
		return tx.QueryRow(r.Context(), `SELECT count(DISTINCT product_id) FROM product_image WHERE content <> ''::bytea`).Scan(&photoCount)
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	templates, err := product.Templates()
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	models := make([]map[string]string, 0, len(templates))
	for _, t := range templates {
		models = append(models, map[string]string{"key": t.Key, "name": t.Name, "summary": t.Summary})
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{
		"schemaVersion": importSchemaVersion,
		"shop":          map[string]string{"slug": shop.Slug, "displayName": shop.DisplayName, "status": shop.Status},
		"key":           map[string]any{"expiresAt": key.ExpiresAt},
		"plan":          cur,
		"usage":         map[string]int{"products": products, "productPhotos": photoCount},
		"limits": map[string]any{
			"requestsPer15Minutes": 120, "photosPer15Minutes": 60, "photoMaxBytes": photos.MaxUpload,
			"logoMaxBytes": branding.MaxUpload, "stagedPhotosMax": stagedPhotosMax, "stagedPhotoHours": stagedPhotoHours,
			"photoFormats": []string{"image/jpeg", "image/png", "image/webp"}, "jsonMaxBytes": importBody,
		},
		"profileFields": map[string]int{"displayName": 80, "city": 80, "aboutText": 1000, "instagramLabel": 40,
			"pickup": 300, "hours": 300, "payment": 300},
		"productFields": map[string]int{"nome": 80, "descricao": 200, "opcao": 60, "produtosPorChamada": maxImportProducts},
		"models":        models,
		"categories":    categories,
		"nearThreshold": importer.NearThreshold,
		"allergens":     catalog.Allergens,
	})
}

// importProfile is the part of the shop's settings an agent may write. A missing field is left as it is; an empty one
// empties it. The slug and the status are not here.
type importProfile struct {
	DisplayName       *string `json:"displayName"`
	City              *string `json:"city"`
	AboutText         *string `json:"aboutText"`
	Whatsapp          *string `json:"whatsapp"`
	InstagramUsername *string `json:"instagramUsername"`
	InstagramEnabled  *bool   `json:"instagramEnabled"`
	InstagramLabel    *string `json:"instagramLabel"`
	Pickup            *string `json:"pickup"`
	Hours             *string `json:"hours"`
	Payment           *string `json:"payment"`
}

func (s *server) importProfile(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	var in importProfile
	if !decodeStrict(w, r, &in) {
		return
	}
	if in == (importProfile{}) {
		s.FieldProblem(w, r, "body", "Informe ao menos um campo do perfil.")
		return
	}
	var out tenant.Settings
	err := s.agentTx(r, p, "IMPORT_PROFILE_SAVED", func(tx pgx.Tx) error {
		cur, err := tenant.Get(r.Context(), tx)
		if err != nil {
			return err
		}
		set := func(dst *string, v *string) {
			if v != nil {
				*dst = *v
			}
		}
		set(&cur.DisplayName, in.DisplayName)
		set(&cur.City, in.City)
		set(&cur.AboutText, in.AboutText)
		set(&cur.Whatsapp, in.Whatsapp)
		set(&cur.InstagramUsername, in.InstagramUsername)
		set(&cur.InstagramLabel, in.InstagramLabel)
		set(&cur.Pickup, in.Pickup)
		set(&cur.Hours, in.Hours)
		set(&cur.Payment, in.Payment)
		if in.InstagramEnabled != nil {
			cur.InstagramEnabled = *in.InstagramEnabled
		}
		if err := tenant.Update(r.Context(), tx, cur); err != nil {
			return err
		}
		if err := discover.Reindex(r.Context(), tx); err != nil {
			return err
		}
		out, err = tenant.Get(r.Context(), tx)
		return err
	})
	var field *tenant.FieldError
	switch {
	case errors.As(err, &field):
		s.FieldProblem(w, r, field.Field, field.Message)
	case err != nil:
		s.Fail(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

// importPhoto stages a photo: processed like the panel's, waiting for a product to take it.
func (s *server) importPhoto(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	if !s.byImportPhoto.Allow(p.KeyID) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas fotos com esta chave. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		comum.Problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	card, width, height, err := photos.Card(data)
	if err != nil {
		comum.Problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
		return
	}
	var id string
	var expires any
	full := false
	err = s.agentTx(r, p, "IMPORT_PHOTO_STAGED", func(tx pgx.Tx) error {
		var n int
		if err := tx.QueryRow(r.Context(), `SELECT count(*) FROM import_photo WHERE expires_at > now()`).Scan(&n); err != nil {
			return err
		}
		if n >= stagedPhotosMax {
			full = true
			return errStaged
		}
		return tx.QueryRow(r.Context(), `
			INSERT INTO import_photo (tenant_id, key_id, content, width, height, expires_at)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, now() + make_interval(hours => $5))
			RETURNING id::text, expires_at`, p.KeyID, card, width, height, stagedPhotoHours).Scan(&id, &expires)
	})
	switch {
	case full:
		comum.Problem(w, r, http.StatusConflict, "TOO_MANY_STAGED", "Há fotos demais esperando um produto. Ligue-as a produtos ou aguarde o prazo.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusCreated, map[string]any{"photoId": id, "width": width, "height": height, "expiresAt": expires})
	}
}

var errStaged = errors.New("import: too many staged photos")

// importLogo sets the logo of the shop's identity draft from the bytes of an image. Nothing is published.
func (s *server) importLogo(w http.ResponseWriter, r *http.Request, p importkey.Principal) {
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, branding.MaxUpload))
	if err != nil {
		comum.Problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A imagem é grande demais (máximo 5 MB).")
		return
	}
	var asset branding.Asset
	var draft branding.Draft
	err = s.agentTx(r, p, "IMPORT_LOGO_SET", func(tx pgx.Tx) error {
		if asset, err = branding.PutAsset(r.Context(), tx, "", "LOGO", data); err != nil {
			return err
		}
		cur, err := branding.GetDraft(r.Context(), tx)
		if err != nil {
			return err
		}
		cfg := cur.Config
		cfg.Identity.LogoAssetID = &asset.ID
		draft, err = branding.SaveDraft(r.Context(), tx, "", cur.Revision, cfg)
		return err
	})
	if err != nil {
		s.BrandingError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, map[string]any{"assetId": asset.ID, "width": asset.Width, "height": asset.Height, "draftRevision": draft.Revision})
}
