// Package guide is the shop's guide and its curation (decision 0059): educational content written, reviewed and
// published by different people of the platform, and shown to the shop it may apply to. It never says that a shop
// complies with anything, and never touches the catalog or the rules that protect a buyer.
package guide

import (
	"net/url"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

// Categories of a claim. The label and the explanation are shown with it, never colour alone.
const (
	Normative = "NORMATIVE"
	Official  = "OFFICIAL"
	Practice  = "PRACTICE"
	Platform  = "PLATFORM"
)

var (
	Categories = []string{Normative, Official, Practice, Platform}
	Themes     = []string{"ALERGENICOS", "FORNECEDORES", "BOAS_PRATICAS", "REVISAO_CATALOGO", "ROTULAGEM", "OPERACAO"}
	// Actions are the only places a topic may send someone: the screens that exist. Content carries no address.
	Actions    = []string{"", "REVIEW_ALLERGENS", "OPEN_CATALOG", "OPEN_SHEETS", "OPEN_SUPPLIES", "OPEN_PROFILE"}
	Places     = []string{"INGREDIENT", "PRODUCT", "SHEET", "PUBLICATION"}
	Activities = []string{"ALIMENTO_PREPARADO", "ALIMENTO_REVENDA", "NAO_ALIMENTO"}
	Packagings = []string{"EMBALADO_ANTES", "EMBALADO_NA_HORA", "SEM_EMBALAGEM"}
	Natures    = []string{"NORMA", "ORIENTACAO_OFICIAL", "EM_ELABORACAO"}
	Spheres    = []string{"FEDERAL", "STATE", "MUNICIPAL"}
	ufs        = strings.Fields("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO")
)

// FieldError is a value that cannot be accepted, said to whoever typed it.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

func bad(field, message string) error { return &FieldError{field, message} }

// Applicability says to whom a topic may apply. An empty list does not restrict, except the activities, which are
// always named: nothing of food reaches another trade by omission.
type Applicability struct {
	Activities []string `json:"activities"`
	Packaging  []string `json:"packaging"`
	UFs        []string `json:"ufs"`
	// Cities are "UF/Name": a municipal rule never reaches another municipality.
	Cities []string `json:"cities"`
}

// Reference points a claim to a source, and to the place inside it.
type Reference struct {
	ID        string `json:"id"`
	Provision string `json:"provision"`
}

// Claim is one statement, with its own nature and grounds.
type Claim struct {
	Text     string      `json:"text"`
	Category string      `json:"category"`
	Sources  []Reference `json:"sources"`
}

// Content is a topic as written. Every field is plain text: there is no markup and no address in it.
type Content struct {
	Theme         string        `json:"theme"`
	Title         string        `json:"title"`
	Question      string        `json:"question"`
	Summary       string        `json:"summary"`
	Context       string        `json:"context"`
	Todo          string        `json:"todo"`
	Reason        string        `json:"reason"`
	Example       string        `json:"example"`
	Caveat        string        `json:"caveat"`
	Checklist     []string      `json:"checklist"`
	Action        string        `json:"action"`
	Places        []string      `json:"places"`
	Claims        []Claim       `json:"claims"`
	Applicability Applicability `json:"applicability"`
	// LegalFrom is when the rule starts to apply, when that is not the editorial date. ReviewBy is the last day the
	// version may be shown without being reviewed again.
	LegalFrom  string `json:"legalFrom"`
	ReviewBy   string `json:"reviewBy"`
	ChangeNote string `json:"changeNote"`
	// Sources are copied into the version when it is sent to review, so what was approved is what is shown.
	Sources []Source `json:"sources,omitempty"`
}

// Source is an official document the content leans on.
type Source struct {
	ID           string `json:"id"`
	Authority    string `json:"authority"`
	Title        string `json:"title"`
	DocRef       string `json:"docRef"`
	URL          string `json:"url"`
	Sphere       string `json:"sphere"`
	UF           string `json:"uf"`
	City         string `json:"city"`
	Nature       string `json:"nature"`
	PublishedOn  string `json:"publishedOn"`
	Edition      string `json:"edition"`
	Verification string `json:"verification,omitempty"`
	Status       string `json:"status,omitempty"`
	CheckedOn    string `json:"checkedOn"`
	Evidence     string `json:"evidence,omitempty"`
}

var address = regexp.MustCompile(`(?i)(://|\bwww\.|javascript:|data:)`)

// plain trims a text and refuses what could become markup, an address or a hidden character.
func plain(field, s string, max int) (string, error) {
	s = strings.TrimSpace(strings.ReplaceAll(s, "\r\n", "\n"))
	if utf8.RuneCountInString(s) > max {
		return "", bad(field, "Texto grande demais.")
	}
	if !utf8.ValidString(s) || strings.ContainsAny(s, "<>") || address.MatchString(s) {
		return "", bad(field, "Use só texto: sem HTML e sem endereços. O endereço oficial fica no cadastro da fonte.")
	}
	for _, r := range s {
		if r != '\n' && (unicode.IsControl(r) || unicode.Is(unicode.Cf, r)) {
			return "", bad(field, "O texto tem caracteres invisíveis.")
		}
	}
	return s, nil
}

func day(field, s string) error {
	if s == "" {
		return nil
	}
	if _, err := time.Parse("2006-01-02", s); err != nil {
		return bad(field, "Data inválida.")
	}
	return nil
}

func subset(field string, got, allowed []string) ([]string, error) {
	out := []string{}
	for _, v := range got {
		if !slices.Contains(allowed, v) {
			return nil, bad(field, "Valor desconhecido.")
		}
		if !slices.Contains(out, v) {
			out = append(out, v)
		}
	}
	return out, nil
}

// Clean checks the shape of a draft. An incomplete draft may be saved; an unsafe one may not.
func (c Content) Clean() (Content, error) {
	var err error
	texts := []struct {
		field string
		value *string
		max   int
	}{{"title", &c.Title, 90}, {"question", &c.Question, 160}, {"summary", &c.Summary, 600}, {"context", &c.Context, 800},
		{"todo", &c.Todo, 600}, {"reason", &c.Reason, 600}, {"example", &c.Example, 600}, {"caveat", &c.Caveat, 600}, {"changeNote", &c.ChangeNote, 300}}
	for _, t := range texts {
		if *t.value, err = plain(t.field, *t.value, t.max); err != nil {
			return c, err
		}
	}
	if !slices.Contains(Themes, c.Theme) {
		return c, bad("theme", "Escolha o tema.")
	}
	if !slices.Contains(Actions, c.Action) {
		return c, bad("action", "Essa ação não existe.")
	}
	if c.Places, err = subset("places", c.Places, Places); err != nil {
		return c, err
	}
	a := &c.Applicability
	if a.Activities, err = subset("activities", a.Activities, Activities); err != nil {
		return c, err
	}
	if a.Packaging, err = subset("packaging", a.Packaging, Packagings); err != nil {
		return c, err
	}
	if a.UFs, err = subset("ufs", a.UFs, ufs); err != nil {
		return c, err
	}
	cities := []string{}
	for _, v := range a.Cities {
		uf, name, ok := strings.Cut(v, "/")
		if name, err = plain("cities", name, 80); err != nil {
			return c, err
		}
		if !ok || name == "" || !slices.Contains(ufs, uf) {
			return c, bad("cities", "Escreva a cidade como UF/Nome.")
		}
		cities = append(cities, uf+"/"+name)
	}
	a.Cities = cities
	if len(c.Checklist) > 8 || len(c.Claims) > 12 {
		return c, bad("claims", "Itens demais.")
	}
	list := []string{}
	for _, item := range c.Checklist {
		if item, err = plain("checklist", item, 200); err != nil {
			return c, err
		}
		if item != "" {
			list = append(list, item)
		}
	}
	c.Checklist = list
	claims := []Claim{}
	for _, claim := range c.Claims {
		if claim.Text, err = plain("claims", claim.Text, 500); err != nil {
			return c, err
		}
		if !slices.Contains(Categories, claim.Category) {
			return c, bad("claims", "Classifique cada afirmação.")
		}
		if len(claim.Sources) > 6 {
			return c, bad("claims", "Fontes demais.")
		}
		refs := []Reference{}
		for _, ref := range claim.Sources {
			if ref.Provision, err = plain("claims", ref.Provision, 160); err != nil {
				return c, err
			}
			refs = append(refs, ref)
		}
		claim.Sources = refs
		claims = append(claims, claim)
	}
	c.Claims = claims
	if err := day("legalFrom", c.LegalFrom); err != nil {
		return c, err
	}
	if err := day("reviewBy", c.ReviewBy); err != nil {
		return c, err
	}
	c.Sources = nil // only the server fills it
	return c, nil
}

// SourceIDs are the sources the claims name.
func (c Content) SourceIDs() []string {
	out := []string{}
	for _, claim := range c.Claims {
		for _, ref := range claim.Sources {
			if !slices.Contains(out, ref.ID) {
				out = append(out, ref.ID)
			}
		}
	}
	return out
}

// Complete says what keeps a content from being reviewed, given the sources it names; revises says that an earlier
// version was published, so the change has to be explained. Whether each source was
// checked is asked again at publication (Checked).
func (c Content) Complete(sources []Source, revises bool, today string) error {
	for field, value := range map[string]string{"title": c.Title, "question": c.Question, "summary": c.Summary,
		"context": c.Context, "todo": c.Todo, "reason": c.Reason, "caveat": c.Caveat} {
		if value == "" {
			return bad(field, "Preencha este campo antes de enviar para revisão.")
		}
	}
	if c.ReviewBy == "" || c.ReviewBy <= today {
		return bad("reviewBy", "Diga até quando o texto vale sem nova revisão (data futura).")
	}
	if len(c.Applicability.Activities) == 0 {
		return bad("activities", "Diga a quais atividades o texto se aplica.")
	}
	if len(c.Claims) == 0 {
		return bad("claims", "Escreva ao menos uma afirmação classificada.")
	}
	if revises && c.ChangeNote == "" {
		return bad("changeNote", "Explique o que mudou.")
	}
	byID := map[string]Source{}
	for _, s := range sources {
		byID[s.ID] = s
	}
	for _, claim := range c.Claims {
		if claim.Text == "" {
			return bad("claims", "Há uma afirmação vazia.")
		}
		if claim.Category != Platform && len(claim.Sources) == 0 {
			return bad("claims", "Toda afirmação precisa de fonte; só a regra da plataforma dispensa.")
		}
		var norm, official bool
		for _, ref := range claim.Sources {
			s, ok := byID[ref.ID]
			if !ok {
				return bad("claims", "Uma fonte citada não existe.")
			}
			if s.Nature == "EM_ELABORACAO" {
				return bad("claims", "Proposta, consulta, voto ou notícia não sustenta afirmação.")
			}
			if claim.Category == Normative && s.Nature != "NORMA" {
				return bad("claims", "Exigência normativa só se apoia em norma, não em orientação.")
			}
			if claim.Category == Normative && ref.Provision == "" {
				return bad("claims", "Exigência normativa precisa do dispositivo da norma.")
			}
			norm = norm || s.Nature == "NORMA"
			official = official || s.Nature == "ORIENTACAO_OFICIAL"
			if s.Sphere == "MUNICIPAL" && !onlyCity(c.Applicability, s.UF, s.City) {
				return bad("cities", "Fonte municipal: restrinja o texto à cidade dela.")
			}
			if s.Sphere == "STATE" && !onlyUF(c.Applicability, s.UF) {
				return bad("ufs", "Fonte estadual: restrinja o texto ao estado dela.")
			}
		}
		if claim.Category == Official && !norm && !official {
			return bad("claims", "Orientação oficial precisa de fonte oficial.")
		}
	}
	return nil
}

func onlyUF(a Applicability, uf string) bool {
	if len(a.UFs) == 0 && len(a.Cities) == 0 {
		return false
	}
	for _, v := range a.UFs {
		if v != uf {
			return false
		}
	}
	for _, v := range a.Cities {
		if !strings.HasPrefix(v, uf+"/") {
			return false
		}
	}
	return true
}

func onlyCity(a Applicability, uf, city string) bool {
	return len(a.UFs) == 0 && len(a.Cities) == 1 && fold(a.Cities[0]) == fold(uf+"/"+city)
}

// Checked says whether every source was verified by a person and still holds.
func Checked(sources []Source) bool {
	for _, s := range sources {
		if s.Verification != "VERIFIED" || s.Status != "ACTIVE" {
			return false
		}
	}
	return true
}

// Required are the kinds of review a content asks for. Each inner list is satisfied by any of its kinds.
func (c Content) Required() [][]string {
	var out [][]string
	for _, claim := range c.Claims {
		if claim.Category == Normative {
			out = append(out, []string{"LEGAL"})
			break
		}
	}
	if slices.ContainsFunc(c.Applicability.Activities, func(a string) bool { return strings.HasPrefix(a, "ALIMENTO") }) {
		out = append(out, []string{"TECHNICAL"})
	}
	if out == nil {
		out = [][]string{{"LEGAL", "TECHNICAL"}}
	}
	return out
}

// Minutes is the reading time, from the words there are.
func (c Content) Minutes() int {
	all := []string{c.Question, c.Summary, c.Context, c.Todo, c.Reason, c.Example, c.Caveat}
	all = append(all, c.Checklist...)
	for _, claim := range c.Claims {
		all = append(all, claim.Text)
	}
	return max(1, (len(strings.Fields(strings.Join(all, " ")))+199)/200)
}

// CleanSource checks a new source. The address is only kept and shown: the server never fetches it.
func CleanSource(s Source) (Source, error) {
	var err error
	for _, t := range []struct {
		field string
		value *string
		max   int
	}{{"authority", &s.Authority, 120}, {"title", &s.Title, 200}, {"docRef", &s.DocRef, 80}, {"city", &s.City, 80}, {"edition", &s.Edition, 80}} {
		if *t.value, err = plain(t.field, *t.value, t.max); err != nil {
			return s, err
		}
	}
	if s.Authority == "" || s.Title == "" {
		return s, bad("title", "Informe o órgão e o título do documento.")
	}
	if !OfficialURL(s.URL) {
		return s, bad("url", "Use o endereço https de um portal oficial (.gov.br ou .leg.br).")
	}
	if !slices.Contains(Natures, s.Nature) || !slices.Contains(Spheres, s.Sphere) {
		return s, bad("nature", "Informe a natureza e a esfera.")
	}
	if (s.Sphere == "FEDERAL" && (s.UF != "" || s.City != "")) || (s.Sphere == "STATE" && (!slices.Contains(ufs, s.UF) || s.City != "")) ||
		(s.Sphere == "MUNICIPAL" && (!slices.Contains(ufs, s.UF) || s.City == "")) {
		return s, bad("uf", "A jurisdição não combina com a esfera.")
	}
	return s, day("publishedOn", s.PublishedOn)
}

// OfficialURL is the list of places an official source may be at.
func OfficialURL(raw string) bool {
	if len(raw) > 500 || strings.ContainsAny(raw, " \\\"'<>\n\t") {
		return false
	}
	u, err := url.Parse(raw)
	if err != nil || u.Scheme != "https" || u.User != nil || u.Port() != "" || u.Opaque != "" {
		return false
	}
	host := strings.ToLower(u.Host)
	return regexp.MustCompile(`^([a-z0-9-]+\.)+(gov|leg)\.br$`).MatchString(host) || host == "gov.br"
}

var sensitive = []*regexp.Regexp{
	regexp.MustCompile(`[\w.+-]+@[\w-]+(\.[\w-]+)+`),
	regexp.MustCompile(`@[A-Za-z0-9._]{3,}`),
	regexp.MustCompile(`\+?\d[\d ().-]{6,}\d`),
}

// Redact takes out of a comment what looks like someone's e-mail, handle, phone or document.
func Redact(s string) string {
	for _, re := range sensitive {
		s = re.ReplaceAllString(s, "[removido]")
	}
	return s
}

func fold(s string) string {
	return strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "é", "e", "ê", "e", "í", "i", "ó", "o", "ô", "o", "õ", "o", "ú", "u", "ü", "u", "ç", "c").
		Replace(strings.ToLower(strings.Join(strings.Fields(s), " ")))
}

// Profile is what the shop said of its operation. "NAO_SEI" and empty are answers too.
type Profile struct {
	Activity  string `json:"activity"`
	Packaging string `json:"packaging"`
	UF        string `json:"uf"`
	City      string `json:"city"`
}

// CleanProfile checks the answer of a shop.
func CleanProfile(p Profile) (Profile, error) {
	if p.Activity == "" {
		p.Activity = "NAO_SEI"
	}
	if p.Packaging == "" {
		p.Packaging = "NAO_SEI"
	}
	if p.Activity != "NAO_SEI" && !slices.Contains(Activities, p.Activity) {
		return p, bad("activity", "Escolha uma das opções.")
	}
	if p.Packaging != "NAO_SEI" && p.Packaging != "VARIA" && !slices.Contains(Packagings, p.Packaging) {
		return p, bad("packaging", "Escolha uma das opções.")
	}
	if p.UF != "" && !slices.Contains(ufs, p.UF) {
		return p, bad("uf", "Escolha o estado.")
	}
	var err error
	p.City, err = plain("city", p.City, 80)
	return p, err
}

// The three answers of applicability.
const (
	Applies      = "APPLIES"
	NotApplies   = "NOT_APPLICABLE"
	Undetermined = "UNKNOWN"
)

// Match compares a content with a shop. Missing information is never read as "does not apply". A rule of a state
// or city is not shown to a shop that did not say where it is: it would be a rule of some other place.
func (a Applicability) Match(p Profile) string {
	if len(a.UFs) > 0 || len(a.Cities) > 0 {
		here := slices.Contains(a.UFs, p.UF) ||
			slices.ContainsFunc(a.Cities, func(c string) bool { return p.City != "" && fold(c) == fold(p.UF+"/"+p.City) })
		if !here {
			return NotApplies
		}
	}
	result := Applies
	for _, d := range []struct {
		value   string
		allowed []string
	}{{p.Activity, a.Activities}, {p.Packaging, a.Packaging}} {
		switch {
		case len(d.allowed) == 0:
		case d.value == "NAO_SEI" || d.value == "VARIA":
			result = Undetermined
		case !slices.Contains(d.allowed, d.value):
			return NotApplies
		}
	}
	return result
}
