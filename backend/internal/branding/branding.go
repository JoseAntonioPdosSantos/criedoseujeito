// Package branding is the visual identity of a shop (decision 0014): name, logo,
// icon and four colours, shared by the shop's panel and the customer's page.
// The platform's own identity (login, onboarding, administration) is fixed and
// never comes from here. A shop only chooses inside a closed set: hex colours
// and named presets; nothing it sends becomes CSS, HTML or a link.
package branding

import (
	"fmt"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"
)

// SchemaVersion lets old revisions be read after the contract grows.
const SchemaVersion = 1

// The institutional palette: what a shop without its own identity uses.
const (
	DefaultPrimary    = "#29132F"
	DefaultSecondary  = "#713453"
	DefaultAccent     = "#C58B68"
	DefaultBackground = "#FAF7F5"
	white             = "#FFFFFF"
	black             = "#000000"
	maxName           = 60
)

// Radius and density are the shop panel's presets; the customer's page ignores them.
const (
	RadiusDiscreet = "discreet"
	RadiusStandard = "standard"
	RadiusSoft     = "soft"
	DensityCompact = "compact"
	DensityComfort = "comfortable"
)

var assetID = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

// Colors are empty when the shop keeps the institutional one.
type Colors struct {
	Primary    string `json:"primary"`
	Secondary  string `json:"secondary"`
	Accent     string `json:"accent"`
	Background string `json:"background"`
}

// The frame the logo is shown in, next to the shop's name (decision 0030).
const (
	ShapeCircle  = "circle"  // round, the default
	ShapeRounded = "rounded" // square with rounded corners
	ShapeWide    = "wide"    // rectangle, for a horizontal logo
	ShapeFree    = "free"    // no frame: the logo as it is
)

// Shape is the logo's frame; anything unknown, or empty in an old revision, is the circle.
func Shape(s string) string {
	switch s {
	case ShapeRounded, ShapeWide, ShapeFree:
		return s
	}
	return ShapeCircle
}

type Identity struct {
	DisplayName string  `json:"displayName"`
	LogoAssetID *string `json:"logoAssetId"`
	IconAssetID *string `json:"iconAssetId"`
	LogoShape   string  `json:"logoShape"`
	// LogoHideName takes the name away when the logo already says it. The name is
	// shown by default, next to the logo, never in its place.
	LogoHideName bool `json:"logoHideName"`
}

type Shared struct {
	Colors Colors `json:"colors"`
}

// Management is read only by the shop's panel; it is never part of the public view.
type Management struct {
	RadiusPreset string `json:"radiusPreset"`
	Density      string `json:"density"`
}

// Config is the document a shop edits and publishes.
type Config struct {
	SchemaVersion int        `json:"schemaVersion"`
	Identity      Identity   `json:"identity"`
	Shared        Shared     `json:"shared"`
	Management    Management `json:"managementAppearance"`
	// Template is the structure of the public shop; empty is the shop's default.
	Template string `json:"storefrontTemplate,omitempty"`
}

// Finding is one thing wrong (or worth a look) with a config.
type Finding struct {
	Field   string `json:"field"`
	Level   string `json:"level"` // "error" blocks publishing; "warning" does not
	Message string `json:"message"`
}

// Normalize cleans a config: trims, upper-cases colours, fills the presets and
// drops an unknown schema. It never invents a colour.
func (c Config) Normalize() Config {
	c.SchemaVersion = SchemaVersion
	c.Identity.DisplayName = strings.Join(strings.Fields(c.Identity.DisplayName), " ")
	c.Identity.LogoShape = Shape(c.Identity.LogoShape)
	c.Shared.Colors = Colors{
		Primary: normalizeHex(c.Shared.Colors.Primary), Secondary: normalizeHex(c.Shared.Colors.Secondary),
		Accent: normalizeHex(c.Shared.Colors.Accent), Background: normalizeHex(c.Shared.Colors.Background),
	}
	for _, p := range []**string{&c.Identity.LogoAssetID, &c.Identity.IconAssetID} {
		if *p != nil && strings.TrimSpace(**p) == "" {
			*p = nil
		}
	}
	switch c.Management.RadiusPreset {
	case RadiusDiscreet, RadiusSoft:
	default:
		c.Management.RadiusPreset = RadiusStandard
	}
	if c.Management.Density != DensityCompact {
		c.Management.Density = DensityComfort
	}
	return c
}

// effective is the config with the institutional colour wherever the shop left one empty.
func (c Config) effective() Colors {
	pick := func(v, d string) string {
		if v == "" {
			return d
		}
		return v
	}
	k := c.Shared.Colors
	return Colors{pick(k.Primary, DefaultPrimary), pick(k.Secondary, DefaultSecondary), pick(k.Accent, DefaultAccent), pick(k.Background, DefaultBackground)}
}

// format lists what is not even well formed: a too long name, a bad id or a
// colour that is not #RRGGBB. A draft cannot be saved with these.
func (c Config) format() []Finding {
	var out []Finding
	bad := func(field, msg string) { out = append(out, Finding{field, "error", msg}) }
	if utf8.RuneCountInString(c.Identity.DisplayName) > maxName {
		bad("identity.displayName", "O nome pode ter até 60 caracteres.")
	}
	if strings.ContainsFunc(c.Identity.DisplayName, func(r rune) bool { return unicode.IsControl(r) }) {
		bad("identity.displayName", "O nome tem caracteres que não podem ser usados.")
	}
	for _, x := range []struct {
		field string
		p     *string
	}{{"identity.logoAssetId", c.Identity.LogoAssetID}, {"identity.iconAssetId", c.Identity.IconAssetID}} {
		if x.p != nil && !assetID.MatchString(*x.p) {
			bad(x.field, "Imagem inválida: envie o arquivo de novo.")
		}
	}
	for _, n := range []struct{ field, label, v string }{
		{"shared.colors.primary", "principal", c.Shared.Colors.Primary}, {"shared.colors.secondary", "secundária", c.Shared.Colors.Secondary},
		{"shared.colors.accent", "de destaque", c.Shared.Colors.Accent}, {"shared.colors.background", "de fundo", c.Shared.Colors.Background},
	} {
		if n.v != "" && !hexColor.MatchString(n.v) {
			bad(n.field, "A cor "+n.label+" precisa ter o formato #RRGGBB, por exemplo #713453.")
		}
	}
	if c.Template != "" && !ValidTemplate(c.Template) {
		bad("storefrontTemplate", "Modelo de vitrine desconhecido: escolha um dos modelos da tela.")
	}
	return out
}

// Validate lists what is wrong with a normalized config. Anything with level
// "error" stops publishing; the editor shows each finding by field.
func (c Config) Validate() []Finding {
	out := c.format()
	if Blocked(out) {
		return out
	}
	warn := func(field, msg string) { out = append(out, Finding{field, "warning", msg}) }
	bad := func(field, msg string) { out = append(out, Finding{field, "error", msg}) }
	if c.Identity.DisplayName == "" {
		bad("identity.displayName", "Escreva o nome que os clientes vão ver.")
	}
	k := c.effective()
	if luminance(k.Background) < 0.6 {
		bad("shared.colors.background", "O fundo precisa ser claro: o texto da loja é escuro. Escolha um tom claro.")
	} else if r := Contrast(k.Primary, k.Background); r < 4.5 {
		bad("shared.colors.primary", "A cor principal é usada em textos e botões e precisa contrastar com o fundo (mínimo 4,5 para 1; esta tem "+ratio(r)+"). Escolha um tom mais escuro.")
	}
	if r := Contrast(k.Secondary, k.Background); r < 3 {
		warn("shared.colors.secondary", "A cor secundária aparece em foco e destaques e tem pouco contraste com o fundo ("+ratio(r)+" para 1; o ideal é 3). Considere escurecê-la.")
	}
	if r := Contrast(k.Accent, k.Background); r < 1.4 {
		warn("shared.colors.accent", "A cor de destaque quase não se distingue do fundo. Ela só enfeita; nada depende só dela.")
	}
	return out
}

// Blocked reports whether any finding stops publishing.
func Blocked(f []Finding) bool {
	for _, x := range f {
		if x.Level == "error" {
			return true
		}
	}
	return false
}

func ratio(r float64) string { return strings.Replace(fmt.Sprintf("%.1f", r), ".", ",", 1) }
