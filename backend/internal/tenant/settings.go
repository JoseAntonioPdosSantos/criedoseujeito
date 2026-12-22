// Package tenant holds the shop: identity, contact channels and settings.
package tenant

import (
	"context"
	"errors"
	"net/url"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
)

// Settings is what a shop configures about itself.
type Settings struct {
	Slug              string `json:"slug"`
	DisplayName       string `json:"displayName"`
	Status            string `json:"status"`
	City              string `json:"city"`
	AboutText         string `json:"aboutText"`
	Whatsapp          string `json:"whatsapp"`
	InstagramUsername string `json:"instagramUsername"`
	InstagramEnabled  bool   `json:"instagramEnabled"`
	InstagramLabel    string `json:"instagramLabel"`
	// How the shop serves: where to pick up or whether it delivers, when it is
	// open and how it is paid. Short texts the public page shows.
	Pickup  string `json:"pickup"`
	Hours   string `json:"hours"`
	Payment string `json:"payment"`
	// Timezone is the shop's clock, that of its agenda. Changed only by SetTimezone.
	Timezone string `json:"timezone"`
	// InstagramURL is built by the server from the username; shops never
	// store a free URL.
	InstagramURL string `json:"instagramUrl"`
}

// FieldError points at the setting that was rejected.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Get reads the shop of the transaction's tenant.
func Get(ctx context.Context, tx pgx.Tx) (Settings, error) {
	var s Settings
	err := tx.QueryRow(ctx, `
		SELECT t.slug, t.display_name, t.status,
		       coalesce(p.city, ''), coalesce(p.about_text, ''), coalesce(p.whatsapp_e164, ''),
		       coalesce(p.instagram_username, ''), coalesce(p.instagram_enabled, false), coalesce(p.instagram_label, ''),
		       coalesce(p.pickup_note, ''), coalesce(p.hours_note, ''), coalesce(p.payment_note, ''), t.timezone
		FROM tenant t LEFT JOIN store_profile p ON p.tenant_id = t.id
		WHERE t.id = nullif(current_setting('app.tenant_id', true), '')::uuid`).
		Scan(&s.Slug, &s.DisplayName, &s.Status, &s.City, &s.AboutText, &s.Whatsapp,
			&s.InstagramUsername, &s.InstagramEnabled, &s.InstagramLabel, &s.Pickup, &s.Hours, &s.Payment, &s.Timezone)
	if s.InstagramUsername != "" {
		s.InstagramURL = "https://www.instagram.com/" + s.InstagramUsername + "/"
	}
	return s, err
}

// Update replaces the editable settings. Slug and status are not editable here.
func Update(ctx context.Context, tx pgx.Tx, s Settings) error {
	s, err := normalize(s)
	if err != nil {
		return err
	}
	// The tenant table is global (no row level security), so the filter by the
	// transaction's tenant is what keeps this update inside the shop.
	tag, err := tx.Exec(ctx, `UPDATE tenant SET display_name = $1 WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`, s.DisplayName)
	if err != nil {
		return err
	}
	if tag.RowsAffected() != 1 {
		return errors.New("tenant: shop not found")
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO store_profile (tenant_id, city, about_text, whatsapp_e164, instagram_username, instagram_enabled, instagram_label, pickup_note, hours_note, payment_note)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, nullif($3, ''), nullif($4, ''), $5, $6, $7, $8, $9)
		ON CONFLICT (tenant_id) DO UPDATE SET
		  city = excluded.city, about_text = excluded.about_text, whatsapp_e164 = excluded.whatsapp_e164,
		  instagram_username = excluded.instagram_username, instagram_enabled = excluded.instagram_enabled,
		  instagram_label = excluded.instagram_label, pickup_note = excluded.pickup_note,
		  hours_note = excluded.hours_note, payment_note = excluded.payment_note, updated_at = now()`,
		s.City, s.AboutText, s.Whatsapp, s.InstagramUsername, s.InstagramEnabled, s.InstagramLabel, s.Pickup, s.Hours, s.Payment)
	return err
}

// SetTimezone changes the shop's clock. Orders already made keep their instants.
func SetTimezone(ctx context.Context, tx pgx.Tx, zone string) error {
	if !clock.ValidZone(zone) {
		return &FieldError{"timezone", "fuso horário desconhecido"}
	}
	_, err := tx.Exec(ctx, `UPDATE tenant SET timezone = $1 WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`, zone)
	return err
}

func normalize(s Settings) (Settings, error) {
	for _, f := range []struct {
		name  string
		value *string
		max   int
	}{
		{"displayName", &s.DisplayName, 80},
		{"city", &s.City, 80},
		{"aboutText", &s.AboutText, 1000},
		{"instagramLabel", &s.InstagramLabel, 40},
		{"pickup", &s.Pickup, 300},
		{"hours", &s.Hours, 300},
		{"payment", &s.Payment, 300},
	} {
		*f.value = strings.TrimSpace(*f.value)
		if utf8.RuneCountInString(*f.value) > f.max || strings.ContainsRune(*f.value, 0) {
			return s, &FieldError{f.name, "texto longo demais ou inválido"}
		}
	}
	if s.DisplayName == "" {
		return s, &FieldError{"displayName", "informe o nome da loja"}
	}
	var err error
	if s.Whatsapp, err = NormalizeWhatsapp(s.Whatsapp); err != nil {
		return s, err
	}
	if s.InstagramUsername, err = NormalizeInstagram(s.InstagramUsername); err != nil {
		return s, err
	}
	if s.InstagramEnabled && s.InstagramUsername == "" {
		return s, &FieldError{"instagramUsername", "informe o perfil para mostrar o botão"}
	}
	return s, nil
}

// NormalizeWhatsapp turns a Brazilian or international number into E.164.
// Empty stays empty.
func NormalizeWhatsapp(input string) (string, error) {
	input = strings.TrimSpace(input)
	if input == "" {
		return "", nil
	}
	bad := &FieldError{"whatsapp", "informe DDD e número, ex.: (11) 91234-5678"}
	var digits strings.Builder
	for _, r := range input {
		switch {
		case r >= '0' && r <= '9':
			digits.WriteRune(r)
		case unicode.IsSpace(r) || strings.ContainsRune("+()-.", r):
		default:
			return "", bad
		}
	}
	n := digits.String()
	if !strings.HasPrefix(input, "+") && (len(n) == 10 || len(n) == 11) {
		n = "55" + n
	}
	if len(n) < 10 || len(n) > 15 || n[0] == '0' {
		return "", bad
	}
	return "+" + n, nil
}

var instagramName = regexp.MustCompile(`^[A-Za-z0-9._]{1,30}$`)

// NormalizeInstagram accepts a username, @username or a profile URL and
// returns the username. Any other host or path is rejected.
func NormalizeInstagram(input string) (string, error) {
	input = strings.TrimSpace(input)
	if input == "" {
		return "", nil
	}
	bad := &FieldError{"instagramUsername", "informe o usuário ou o endereço do perfil no Instagram"}
	name := strings.TrimPrefix(input, "@")
	if strings.Contains(input, "/") {
		raw := input
		if !strings.Contains(raw, "://") {
			raw = "https://" + raw
		}
		u, err := url.Parse(raw)
		if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.User != nil {
			return "", bad
		}
		if host := strings.ToLower(u.Host); host != "instagram.com" && host != "www.instagram.com" {
			return "", bad
		}
		name = strings.Trim(u.Path, "/")
	}
	// "p", "reel" and the like are pages of Instagram, not profiles.
	switch strings.ToLower(name) {
	case "p", "reel", "reels", "stories", "explore", "accounts", "direct", ".", "..":
		return "", bad
	}
	if !instagramName.MatchString(name) {
		return "", bad
	}
	return name, nil
}
