package branding

import (
	"fmt"
	"math"
	"regexp"
	"strings"
)

var hexColor = regexp.MustCompile(`^#[0-9A-F]{6}$`)

type rgb struct{ r, g, b float64 } // 0..255

func parse(h string) rgb {
	var r, g, b int
	_, _ = fmt.Sscanf(h, "#%02X%02X%02X", &r, &g, &b)
	return rgb{float64(r), float64(g), float64(b)}
}

func (c rgb) hex() string {
	f := func(v float64) int { return int(math.Round(math.Min(255, math.Max(0, v)))) }
	return fmt.Sprintf("#%02X%02X%02X", f(c.r), f(c.g), f(c.b))
}

// luminance is the relative luminance of WCAG 2.2.
func luminance(h string) float64 {
	c := parse(h)
	lin := func(v float64) float64 {
		v /= 255
		if v <= 0.03928 {
			return v / 12.92
		}
		return math.Pow((v+0.055)/1.055, 2.4)
	}
	return 0.2126*lin(c.r) + 0.7152*lin(c.g) + 0.0722*lin(c.b)
}

// Contrast is the WCAG contrast ratio between two colours, from 1 to 21.
func Contrast(a, b string) float64 {
	la, lb := luminance(a), luminance(b)
	if la < lb {
		la, lb = lb, la
	}
	return (la + 0.05) / (lb + 0.05)
}

// mix blends from towards to; t = 0 is from, 1 is to.
func mix(from, to string, t float64) string {
	a, b := parse(from), parse(to)
	return rgb{a.r + (b.r-a.r)*t, a.g + (b.g-a.g)*t, a.b + (b.b-a.b)*t}.hex()
}

// best picks, among the candidates, the colour that reads best on bg.
func best(bg string, candidates ...string) string {
	out, top := candidates[0], 0.0
	for _, c := range candidates {
		if r := Contrast(c, bg); r > top {
			out, top = c, r
		}
	}
	return out
}

// towards moves from toward to in small steps until it reaches the ratio on bg
// (or the end), so a derived colour is as close to the brand as legibility allows.
func towards(from, to string, ratio float64, bgs ...string) string {
	for t := 0.0; t <= 1.0001; t += 0.02 {
		c := mix(from, to, t)
		ok := true
		for _, bg := range bgs {
			ok = ok && Contrast(c, bg) >= ratio
		}
		if ok {
			return c
		}
	}
	return to
}

func normalizeHex(s string) string { return strings.ToUpper(strings.TrimSpace(s)) }
