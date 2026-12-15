package httpapi

import (
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/branding"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"

	"github.com/jackc/pgx/v5"
)

// The shop's visual identity (decision 0014). Writing belongs to the owner, in
// the panel; the customer's page only reads the published revision, found by
// its link, never by an id it sends. Nothing here touches the login screens:
// those do not call these routes.

const (
	staffAssets    = "/api/v1/shop/branding/assets/"
	customerAssets = "/api/v1/public/branding/assets/"
)

func (s *server) brandingError(w http.ResponseWriter, r *http.Request, err error) {
	var invalid *branding.InvalidError
	switch {
	case errors.As(err, &invalid):
		details := make([]map[string]string, len(invalid.Findings))
		for i, f := range invalid.Findings {
			details[i] = map[string]string{"field": f.Field, "level": f.Level, "message": f.Message}
		}
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "A identidade visual tem problemas", details...)
	case errors.Is(err, branding.ErrConflict):
		problem(w, r, http.StatusConflict, "BRANDING_CHANGED", "A aparência mudou em outra tela. Recarregue a página.")
	case errors.Is(err, branding.ErrNotFound), errors.Is(err, branding.ErrNoVersion):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
	case errors.Is(err, branding.ErrImage):
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "A imagem não pôde ser usada. Envie um PNG, JPEG ou WebP de até 5 MB e 4096 × 4096 pixels.")
	case errors.Is(err, branding.ErrTooMany):
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", "Há imagens demais guardadas para esta loja.")
	default:
		s.linkError(w, r, err)
	}
}

type brandingView struct {
	Published *branding.Revision  `json:"published"`
	Current   branding.View       `json:"current"`
	Draft     branding.Draft      `json:"draft"`
	Preview   branding.View       `json:"preview"`
	Findings  []branding.Finding  `json:"findings"`
	History   []branding.Revision `json:"history"`
}

func viewBranding(r *http.Request, tx pgx.Tx) (brandingView, error) {
	var v brandingView
	var err error
	if v.Published, err = branding.Published(r.Context(), tx); err != nil {
		return v, err
	}
	if v.Draft, err = branding.GetDraft(r.Context(), tx); err != nil {
		return v, err
	}
	v.Current = branding.Project(v.Published, staffAssets, true)
	v.Preview = branding.Project(&branding.Revision{Version: v.Draft.Revision, Config: v.Draft.Config}, staffAssets, true)
	if v.Findings, err = branding.Check(r.Context(), tx, v.Draft.Config); err != nil {
		return v, err
	}
	v.History, err = branding.Revisions(r.Context(), tx, 20)
	return v, err
}

func (s *server) getBranding(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out brandingView
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) { out, err = viewBranding(r, tx); return err })
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

// getTheme is the small read every panel page makes once the person is in.
func (s *server) getTheme(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out branding.View
	err := s.shopTx(r, p, "", func(tx pgx.Tx) error {
		pub, err := branding.Published(r.Context(), tx)
		if err != nil {
			return err
		}
		out = branding.Project(pub, staffAssets, true)
		if pub == nil {
			// No identity of its own yet: the shop's name, on the platform's colours.
			st, err := tenant.Get(r.Context(), tx)
			out.DisplayName = st.DisplayName
			return err
		}
		return nil
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, out)
}

func (s *server) putBrandingDraft(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int             `json:"revision"`
		Config   branding.Config `json:"config"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out brandingView
	err := s.shopTx(r, p, "BRANDING_DRAFT_SAVED", func(tx pgx.Tx) (err error) {
		if _, err = branding.SaveDraft(r.Context(), tx, p.UserID, in.Revision, in.Config); err != nil {
			return err
		}
		out, err = viewBranding(r, tx)
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) validateBranding(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Config branding.Config `json:"config"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out []branding.Finding
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) { out, err = branding.Check(r.Context(), tx, in.Config); return err })
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	cfg := in.Config.Normalize()
	body := map[string]any{"findings": out, "blocked": branding.Blocked(out)}
	if !hasFormatError(out) {
		body["tokens"], body["pairs"] = branding.Resolve(cfg).Tokens, branding.Pairs(cfg)
	}
	writeJSON(w, http.StatusOK, body)
}

// hasFormatError is true when a colour is not even a colour: nothing can be derived from it.
func hasFormatError(f []branding.Finding) bool {
	for _, x := range f {
		if x.Level == "error" && strings.Contains(x.Message, "formato #RRGGBB") {
			return true
		}
	}
	return false
}

func (s *server) publishBranding(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int `json:"revision"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out brandingView
	err := s.shopTx(r, p, "BRANDING_PUBLISHED", func(tx pgx.Tx) (err error) {
		if _, err = branding.Publish(r.Context(), tx, p.UserID, in.Revision); err != nil {
			return err
		}
		out, err = viewBranding(r, tx)
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) restoreBranding(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Version int `json:"version"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out brandingView
	err := s.shopTx(r, p, "BRANDING_RESTORED", func(tx pgx.Tx) (err error) {
		if _, err = branding.Restore(r.Context(), tx, p.UserID, in.Version); err != nil {
			return err
		}
		out, err = viewBranding(r, tx)
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) resetBranding(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Revision int `json:"revision"`
	}
	if !decode(w, r, &in) {
		return
	}
	var out brandingView
	err := s.shopTx(r, p, "BRANDING_DRAFT_RESET", func(tx pgx.Tx) (err error) {
		if _, err = branding.Reset(r.Context(), tx, p.UserID, in.Revision); err != nil {
			return err
		}
		out, err = viewBranding(r, tx)
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

// uploadBrandAsset takes one image as the body of the request, like the
// customer's photos: checked by what it contains and written again.
func (s *server) uploadBrandAsset(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	kind := map[string]string{"logo": "LOGO", "icon": "ICON"}[r.URL.Query().Get("kind")]
	if kind == "" {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Informe kind=logo ou kind=icon")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, branding.MaxUpload))
	if err != nil {
		problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A imagem é grande demais (máximo 5 MB).")
		return
	}
	var out branding.Asset
	err = s.shopTx(r, p, "BRANDING_ASSET_UPLOADED", func(tx pgx.Tx) (err error) {
		out, err = branding.PutAsset(r.Context(), tx, p.UserID, kind, data)
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"assetId": out.ID, "kind": out.Kind, "width": out.Width, "height": out.Height,
		"url": staffAssets + out.ID})
}

func writeAsset(w http.ResponseWriter, a branding.Asset) {
	h := w.Header()
	h.Set("Content-Type", "image/png")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Content-Security-Policy", "default-src 'none'; sandbox")
	h.Set("Cache-Control", "private, max-age=3600")
	h.Set("Content-Length", strconv.Itoa(len(a.Bytes)))
	_, _ = w.Write(a.Bytes)
}

func (s *server) getBrandAsset(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var a branding.Asset
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		a, err = branding.ReadAsset(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeAsset(w, a)
}

// publicBranding is the customer page's identity: only the published revision,
// only what the customer needs (no draft, no panel preferences, no internal ids
// beyond the image names), found by the link's session.
func (s *server) publicBranding(w http.ResponseWriter, r *http.Request) {
	var out branding.View
	err := s.links.Within(r.Context(), customerToken(r), func(tx pgx.Tx, _ attendance.Customer) error {
		pub, err := branding.Published(r.Context(), tx)
		out = branding.Project(pub, customerAssets, false)
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	etag := `"b` + strconv.Itoa(out.Revision) + `"`
	h := w.Header()
	h.Set("Cache-Control", "no-cache")
	h.Set("ETag", etag)
	if r.Header.Get("If-None-Match") == etag {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) publicBrandAsset(w http.ResponseWriter, r *http.Request) {
	var a branding.Asset
	err := s.links.Within(r.Context(), customerToken(r), func(tx pgx.Tx, _ attendance.Customer) (err error) {
		a, err = branding.ReadPublishedAsset(r.Context(), tx, r.PathValue("id"))
		return err
	})
	if err != nil {
		s.brandingError(w, r, err)
		return
	}
	writeAsset(w, a)
}
