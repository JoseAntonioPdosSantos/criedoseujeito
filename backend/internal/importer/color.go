package importer

import (
	"fmt"
	"math"
	"sort"
	"strings"

	"criedoseujeito/api/internal/branding"
	"criedoseujeito/api/internal/themes"
)

// Colour science for the palette an agent read from a brand. Everything here is arithmetic on #RRGGBB values: the
// system never looks at an image. OKLab (Björn Ottosson) is used because its distances follow what people see.

type lab struct{ L, A, B float64 }
type lch struct{ L, C, H float64 } // H in degrees

func srgbToLinear(v float64) float64 {
	if v <= 0.04045 {
		return v / 12.92
	}
	return math.Pow((v+0.055)/1.055, 2.4)
}

func linearToSRGB(v float64) float64 {
	if v <= 0.0031308 {
		return 12.92 * v
	}
	return 1.055*math.Pow(v, 1/2.4) - 0.055
}

func parseHex(h string) (r, g, b float64) {
	var ri, gi, bi int
	_, _ = fmt.Sscanf(strings.TrimPrefix(h, "#"), "%02x%02x%02x", &ri, &gi, &bi)
	return float64(ri) / 255, float64(gi) / 255, float64(bi) / 255
}

func toLab(h string) lab {
	r, g, b := parseHex(h)
	r, g, b = srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)
	l := math.Cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b)
	m := math.Cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b)
	s := math.Cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b)
	return lab{0.2104542553*l + 0.7936177850*m - 0.0040720468*s, 1.9779984951*l - 2.4285922050*m + 0.4505937099*s, 0.0259040371*l + 0.7827717662*m - 0.8086757660*s}
}

func (c lab) lch() lch {
	h := math.Atan2(c.B, c.A) * 180 / math.Pi
	if h < 0 {
		h += 360
	}
	return lch{c.L, math.Hypot(c.A, c.B), h}
}

func (c lch) lab() lab {
	rad := c.H * math.Pi / 180
	return lab{c.L, c.C * math.Cos(rad), c.C * math.Sin(rad)}
}

// linear returns the linear sRGB of an OKLab colour, possibly outside 0..1.
func (c lab) linear() (r, g, b float64) {
	l := math.Pow(c.L+0.3963377774*c.A+0.2158037573*c.B, 3)
	m := math.Pow(c.L-0.1055613458*c.A-0.0638541728*c.B, 3)
	s := math.Pow(c.L-0.0894841775*c.A-1.2914855480*c.B, 3)
	return 4.0767416621*l - 3.3077115913*m + 0.2309699292*s, -1.2684380046*l + 2.6097574011*m - 0.3413193965*s, -0.0041960863*l - 0.7034186147*m + 1.7076147010*s
}

func inGamut(c lch) bool {
	r, g, b := c.lab().linear()
	const e = 1e-6
	return r >= -e && r <= 1+e && g >= -e && g <= 1+e && b >= -e && b <= 1+e
}

// hex turns an OKLCH colour into #RRGGBB, reducing the chroma (never the lightness or the hue) until it fits sRGB.
func (c lch) hex() string {
	c.L = math.Min(math.Max(c.L, 0), 1)
	if !inGamut(c) {
		lo, hi := 0.0, c.C
		for i := 0; i < 30; i++ {
			mid := (lo + hi) / 2
			if inGamut(lch{c.L, mid, c.H}) {
				lo = mid
			} else {
				hi = mid
			}
		}
		c.C = lo
	}
	r, g, b := c.lab().linear()
	q := func(v float64) int {
		return int(math.Round(math.Min(math.Max(linearToSRGB(math.Min(math.Max(v, 0), 1)), 0), 1) * 255))
	}
	return fmt.Sprintf("#%02X%02X%02X", q(r), q(g), q(b))
}

func distance(a, b string) float64 {
	x, y := toLab(a), toLab(b)
	return math.Sqrt((x.L-y.L)*(x.L-y.L) + (x.A-y.A)*(x.A-y.A) + (x.B-y.B)*(x.B-y.B))
}

func hueGap(a, b float64) float64 {
	d := math.Abs(a-b) - 360*math.Floor(math.Abs(a-b)/360)
	return math.Min(d, 360-d)
}

// PaletteDistance is the mean OKLab distance between the four roles of two palettes.
func PaletteDistance(a, b themes.Colors) float64 {
	return (distance(a.Primary, b.Primary) + distance(a.Secondary, b.Secondary) + distance(a.Accent, b.Accent) + distance(a.Background, b.Background)) / 4
}

// NearThreshold is how close (mean OKLab distance) two palettes must be to count as the same theme. It was set with
// the four seed themes of decision 0035: they are all at least about 0.058 apart, twice this, and a palette is near its own seed
// when each role moves by a few percent.
const NearThreshold = 0.03

// Swatch is a colour the agent read, with how much of the brand it takes (any positive number; absent counts as 1).
type Swatch struct {
	Hex    string  `json:"hex"`
	Weight float64 `json:"peso"`
}

const maxSwatches = 12

// CleanSwatches validates and merges the colours: well-formed, upper case, repeated ones added together.
func CleanSwatches(in []Swatch) ([]Swatch, error) {
	if len(in) == 0 || len(in) > maxSwatches {
		return nil, fmt.Errorf("cores: envie de 1 a %d cores", maxSwatches)
	}
	index := map[string]int{}
	var out []Swatch
	for _, s := range in {
		h := strings.ToUpper(strings.TrimSpace(s.Hex))
		if len(h) != 7 || h[0] != '#' || strings.Trim(h[1:], "0123456789ABCDEF") != "" {
			return nil, fmt.Errorf("cores: %q não está no formato #RRGGBB", s.Hex)
		}
		w := s.Weight
		if w == 0 {
			w = 1
		}
		if w < 0 || math.IsNaN(w) || math.IsInf(w, 0) || w > 1e9 {
			return nil, fmt.Errorf("cores: o peso de %s precisa ser um número positivo", h)
		}
		if i, ok := index[h]; ok {
			out[i].Weight += w
			continue
		}
		index[h] = len(out)
		out = append(out, Swatch{h, w})
	}
	return out, nil
}

// Analysis is what the system makes of a palette: the four roles, what the contract says of them, and, when it
// found an error, the adjusted version and what changed. Nothing here is saved.
type Analysis struct {
	Roles    themes.Colors      `json:"roles"`
	Notes    []string           `json:"notes"`
	Findings []branding.Finding `json:"findings"`
	Adjusted *themes.Colors     `json:"adjusted,omitempty"`
	Changes  []string           `json:"changes,omitempty"`
}

type cand struct {
	hex string
	c   lch
	w   float64
}

func pick(pool []cand, ok func(cand) bool) (cand, bool) {
	best, found := cand{}, false
	for _, c := range pool {
		if !ok(c) {
			continue
		}
		// An achromatic colour still counts a little: a brand that is black on white has a primary.
		if score := c.w * (c.c.C + 0.02); !found || score > best.w*(best.c.C+0.02) {
			best, found = c, true
		}
	}
	return best, found
}

func without(pool []cand, hexes ...string) []cand {
	var out []cand
	for _, c := range pool {
		keep := true
		for _, h := range hexes {
			keep = keep && c.hex != h
		}
		if keep {
			out = append(out, c)
		}
	}
	return out
}

// MapRoles gives each of the four roles a colour, by fixed rules. A role the palette cannot supply is derived from
// the primary and said so in the notes.
func MapRoles(sw []Swatch) (themes.Colors, []string) {
	all := make([]cand, len(sw))
	for i, s := range sw {
		all[i] = cand{s.Hex, toLab(s.Hex).lch(), s.Weight}
	}
	sort.SliceStable(all, func(i, j int) bool { return all[i].w > all[j].w })
	var notes []string

	// Background: the lightest of the pale, nearly neutral colours.
	var bg cand
	haveBG := false
	for _, c := range all {
		if c.c.L >= 0.9 && c.c.C <= 0.06 && (!haveBG || c.c.L > bg.c.L) {
			bg, haveBG = c, true
		}
	}
	pool := all
	if haveBG {
		pool = without(all, bg.hex)
	}
	if len(pool) == 0 {
		pool = all
	}

	// Primary: the heaviest and most chromatic of the dark ones; if none is dark, the best of the rest, darkened.
	pri, ok := pick(pool, func(c cand) bool { return c.c.L <= 0.55 })
	if !ok {
		pri, _ = pick(pool, func(cand) bool { return true })
		pri.c.L = 0.38
		notes = append(notes, "principal: nenhuma cor era escura o bastante; a mais forte foi escurecida")
	}
	if !haveBG {
		bg = cand{c: lch{0.97, math.Min(pri.c.C*0.12, 0.02), pri.c.H}}
		notes = append(notes, "fundo: a paleta não tinha um tom claro e neutro; foi derivado da cor principal")
	}

	// Secondary: another colour that is not the primary again.
	rest := without(pool, pri.hex)
	sec, ok := pick(rest, func(c cand) bool { return hueGap(c.c.H, pri.c.H) >= 15 || math.Abs(c.c.L-pri.c.L) >= 0.08 })
	if !ok {
		sec = cand{c: lch{math.Min(pri.c.L+0.1, 0.6), pri.c.C, pri.c.H}}
		notes = append(notes, "secundária: a paleta não tinha outra cor distinta; foi derivada da principal")
	}
	// Accent: the next one, apart from both in hue or in lightness.
	rest = without(rest, sec.hex)
	acc, ok := pick(rest, func(c cand) bool { return hueGap(c.c.H, pri.c.H) >= 25 || math.Abs(c.c.L-pri.c.L) >= 0.15 })
	if !ok {
		acc = cand{c: lch{0.75, pri.c.C * 0.9, pri.c.H}}
		notes = append(notes, "destaque: a paleta não tinha uma terceira cor distinta; foi derivada da principal")
	}
	hexOf := func(c cand) string {
		if c.hex != "" && toLab(c.hex).lch() == c.c {
			return c.hex
		}
		return c.c.hex()
	}
	return themes.Colors{Primary: hexOf(pri), Secondary: hexOf(sec), Accent: hexOf(acc), Background: hexOf(bg)}, notes
}

// Analyze maps the palette to roles and measures it with the identity contract (themes.Check: no new algorithm). If
// there is an error it also offers an adjusted palette: only the primary and the secondary get darker, in fixed
// steps, with hue and chroma kept.
func Analyze(sw []Swatch) (Analysis, error) {
	sw, err := CleanSwatches(sw)
	if err != nil {
		return Analysis{}, err
	}
	roles, notes := MapRoles(sw)
	a := Analysis{Roles: roles, Notes: notes, Findings: themes.Check(roles)}
	if a.Findings == nil {
		a.Findings = []branding.Finding{}
	}
	if !blocked(a.Findings) && len(a.Findings) == 0 {
		return a, nil
	}
	adj := roles
	dark := func(hex *string, label string, ok func(themes.Colors) bool) {
		c := toLab(*hex).lch()
		start := *hex
		for step := 0; step < 30 && !ok(adj); step++ {
			c.L -= 0.02
			if c.L < 0.15 {
				break
			}
			*hex = c.hex()
		}
		if *hex != start {
			a.Changes = append(a.Changes, fmt.Sprintf("%s: %s → %s (mais escura, para contrastar com o fundo)", label, start, *hex))
		}
	}
	noErr := func(c themes.Colors) bool { return !blocked(themes.Check(c)) }
	dark(&adj.Primary, "principal", noErr)
	noWarn := func(c themes.Colors) bool { return len(themes.Check(c)) == 0 }
	if !noWarn(adj) {
		dark(&adj.Secondary, "secundária", func(c themes.Colors) bool { return secondaryOK(c) })
	}
	if len(a.Changes) > 0 {
		a.Adjusted = &adj
	}
	return a, nil
}

func secondaryOK(c themes.Colors) bool {
	for _, f := range themes.Check(c) {
		if f.Field == "colors.secondary" {
			return false
		}
	}
	return true
}

func blocked(f []branding.Finding) bool { return branding.Blocked(f) }

// Near is a theme of the library close to a palette.
type Near struct {
	Slug     string  `json:"slug"`
	Name     string  `json:"name,omitempty"`
	Status   string  `json:"status"`
	Distance float64 `json:"distance"`
}

// Nearest returns the themes within NearThreshold of the roles, the closest first.
func Nearest(roles themes.Colors, lib []themes.Neighbour) []Near {
	var out []Near
	for _, n := range lib {
		if d := PaletteDistance(roles, n.Colors); d <= NearThreshold {
			out = append(out, Near{n.Slug, n.Name, n.Status, math.Round(d*1000) / 1000})
		}
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Distance < out[j].Distance })
	return out
}
