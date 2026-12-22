// Package themes is the global library of visual identity themes (decision 0035): a name and the four colours
// the branding contract supports. A shop that picks a theme gets a copy of the colours in its own draft; nothing
// here changes a shop's identity, and nothing a theme carries becomes CSS, HTML or a link: only #RRGGBB values.
// Only the platform administration writes. The checks are the branding package's own: this package does not
// measure contrast itself.
package themes

import (
	"errors"
	"regexp"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"criedoseujeito/api/internal/branding"
)

// States of a theme. A published theme can have unpublished changes in its draft at the same time.
const (
	Draft     = "DRAFT"
	Published = "PUBLISHED"
	Archived  = "ARCHIVED"
)

var (
	ErrNotFound  = errors.New("themes: not found")
	ErrChanged   = errors.New("themes: changed by someone else")
	ErrSlugTaken = errors.New("themes: identifier already used")
)

// StateError is an operation the theme's state does not allow.
type StateError struct{ Message string }

func (e *StateError) Error() string { return e.Message }

// FieldError is a value that is not valid.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// BlockedError is a publication stopped by findings of level error.
type BlockedError struct{ Findings []branding.Finding }

func (e *BlockedError) Error() string { return "themes: publication blocked" }

type Colors struct {
	Primary    string `json:"primary"`
	Secondary  string `json:"secondary"`
	Accent     string `json:"accent"`
	Background string `json:"background"`
}

// Input is what the administrator types for a theme.
type Input struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Colors      Colors `json:"colors"`
}

type Revision struct {
	ID          string    `json:"id"`
	Version     int       `json:"version"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Colors      Colors    `json:"colors"`
	CreatedAt   time.Time `json:"createdAt"`
}

// Template is a theme as the administration sees it: the draft being edited and the published version, if any.
type Template struct {
	ID        string    `json:"id"`
	Slug      string    `json:"slug"`
	Status    string    `json:"status"`
	Draft     Input     `json:"draft"`
	Revision  int       `json:"revision"` // of the draft; the editor sends it back to save or publish
	Published *Revision `json:"published"`
	Pending   bool      `json:"pending"` // the draft differs from what is published
	// Origin is "import" for a theme an external agent proposed (decision 0037), empty for the administration's own.
	Origin       string    `json:"origin,omitempty"`
	OriginTenant string    `json:"originTenant,omitempty"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

var (
	hex  = regexp.MustCompile(`^#[0-9A-Fa-f]{6}$`)
	slug = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)
)

func bad(field, message string) error { return &FieldError{field, message} }

// Clean trims, upper-cases the colours and refuses what is not a well-formed theme. A draft may still have colours
// that do not read well together: that is a finding, and it only blocks publishing.
func (in Input) Clean() (Input, error) {
	in.Name, in.Description = strings.TrimSpace(in.Name), strings.TrimSpace(in.Description)
	switch {
	case in.Name == "" || utf8.RuneCountInString(in.Name) > 60:
		return in, bad("name", "Informe o nome (até 60 letras).")
	case strings.ContainsFunc(in.Name, unicode.IsControl):
		return in, bad("name", "O nome tem caracteres que não podem ser usados.")
	case utf8.RuneCountInString(in.Description) > 300 || strings.ContainsFunc(in.Description, func(r rune) bool { return unicode.IsControl(r) && r != '\n' }):
		return in, bad("description", "A descrição pode ter até 300 letras, sem caracteres de controle.")
	}
	for _, c := range []struct {
		field, label string
		v            *string
	}{{"colors.primary", "principal", &in.Colors.Primary}, {"colors.secondary", "secundária", &in.Colors.Secondary},
		{"colors.accent", "de destaque", &in.Colors.Accent}, {"colors.background", "de fundo", &in.Colors.Background}} {
		*c.v = strings.TrimSpace(*c.v)
		if !hex.MatchString(*c.v) {
			return in, bad(c.field, "A cor "+c.label+" precisa ter o formato #RRGGBB, por exemplo #713453.")
		}
		*c.v = strings.ToUpper(*c.v)
	}
	return in, nil
}

func config(c Colors) branding.Config {
	cfg := branding.Config{Identity: branding.Identity{DisplayName: "Tema"}, Shared: branding.Shared{Colors: branding.Colors(c)}}
	return cfg.Normalize()
}

// Check is the branding contract's own validation applied to the four colours: the same findings a shop would get
// for the same colours. Fields are named colors.*.
func Check(c Colors) []branding.Finding {
	found := config(c).Validate()
	out := make([]branding.Finding, 0, len(found))
	for _, f := range found {
		f.Field = strings.Replace(f.Field, "shared.colors.", "colors.", 1)
		out = append(out, f)
	}
	return out
}

// Preview is what a screen needs to show the colours: the derived tokens and each pairing's contrast.
func Preview(c Colors) (map[string]string, []branding.Pair) {
	cfg := config(c)
	return branding.Resolve(cfg).Tokens, branding.Pairs(cfg)
}

var fold = strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "ä", "a", "é", "e", "è", "e", "ê", "e", "ë", "e",
	"í", "i", "ì", "i", "î", "i", "ï", "i", "ó", "o", "ò", "o", "ô", "o", "õ", "o", "ö", "o", "ú", "u", "ù", "u", "û", "u",
	"ü", "u", "ç", "c", "ñ", "n")

// Slugify makes a stable identifier from a name: lower case, letters and digits, single hyphens, at most 40.
func Slugify(name string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(fold.Replace(strings.ToLower(name))) {
		switch {
		case r >= 'a' && r <= 'z', r >= '0' && r <= '9':
			b.WriteRune(r)
		default:
			if b.Len() > 0 && !strings.HasSuffix(b.String(), "-") {
				b.WriteByte('-')
			}
		}
	}
	s := strings.Trim(b.String(), "-")
	if len(s) > 40 {
		s = strings.Trim(s[:40], "-")
	}
	return s
}

// ValidSlug says whether s can be an identifier.
func ValidSlug(s string) bool { return len(s) >= 1 && len(s) <= 40 && slug.MatchString(s) }
