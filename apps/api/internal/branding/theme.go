package branding

// Theme is what the screens apply: fixed keys, values that are always #RRGGBB.
// The derived colours (text, hover, focus, borders) are computed here, once, so
// a legible pair is guaranteed whatever the four chosen colours are.
type Theme struct {
	Tokens map[string]string `json:"tokens"`
}

// Resolve derives the semantic tokens from the (valid) config.
func Resolve(c Config) Theme {
	k := c.effective()
	p, s, a, bg := k.Primary, k.Secondary, k.Accent, k.Background
	onPrimary := best(p, white, black)
	hover := mix(p, black, 0.18)
	if Contrast(onPrimary, hover) < 4.5 {
		hover = mix(p, white, 0.18)
	}
	focus := s
	if Contrast(s, bg) < 3 {
		focus = p
	}
	// Tinted surfaces carry the text too: the tint backs off if it would cost the primary its 4.5:1.
	tint := func(t float64) string {
		for {
			c := mix(bg, s, t)
			if t <= 0 || Contrast(p, c) >= 4.5 {
				return c
			}
			t -= 0.02
		}
	}
	soft, selected := tint(0.06), tint(0.10)
	border := mix(bg, p, 0.14)
	control := towards(mix(bg, p, 0.45), p, 3, bg)
	if Contrast(control, white) < 3 {
		control = towards(control, p, 3, white)
	}
	t := map[string]string{
		"--brand-primary": p, "--brand-secondary": s, "--brand-accent": a,
		"--background": bg, "--surface": white, "--surface-soft": soft, "--surface-selected": selected,
		"--border": border, "--control-border": control,
		"--text-primary": p, "--text-secondary": towards(mix(bg, p, 0.55), p, 4.5, bg, soft, selected),
		"--primary-action": p, "--on-primary": onPrimary, "--primary-hover": hover,
		"--secondary-action": s, "--on-secondary": best(s, white, black),
		"--accent": a, "--accent-foreground": best(a, p, white, black), "--accent-text": towards(a, black, 4.5, bg),
		"--focus": focus,
	}
	return Theme{Tokens: t}
}

// Allowed lists the token keys a screen may apply; anything else is dropped.
func Allowed() []string {
	out := make([]string, 0, 24)
	for k := range Resolve(Config{}).Tokens {
		out = append(out, k)
	}
	return out
}

// Pair is one text/background pairing with the ratio it reaches and the one it needs.
type Pair struct {
	Label string  `json:"label"`
	Ratio float64 `json:"ratio"`
	Min   float64 `json:"min"`
	OK    bool    `json:"ok"`
}

// Pairs lists the pairings the screens rely on, measured on the derived tokens,
// so the editor can show what the choice of colours really gives.
func Pairs(c Config) []Pair {
	t := Resolve(c).Tokens
	mk := func(label, fg, bg string, min float64) Pair {
		r := Contrast(t[fg], t[bg])
		return Pair{label, float64(int(r*10+0.5)) / 10, min, r >= min}
	}
	return []Pair{
		mk("Texto sobre o fundo", "--text-primary", "--background", 4.5),
		mk("Texto de apoio sobre o fundo", "--text-secondary", "--background", 4.5),
		mk("Texto de apoio sobre superfícies tingidas", "--text-secondary", "--surface-selected", 4.5),
		mk("Texto dos botões", "--on-primary", "--primary-action", 4.5),
		mk("Texto do item de menu ativo", "--on-secondary", "--secondary-action", 4.5),
		mk("Texto sobre a cor de destaque", "--accent-foreground", "--accent", 4.5),
		mk("Detalhes em cor de destaque sobre o fundo", "--accent-text", "--background", 4.5),
		mk("Borda dos campos sobre o fundo", "--control-border", "--background", 3),
		mk("Contorno de foco sobre o fundo", "--focus", "--background", 3),
	}
}
