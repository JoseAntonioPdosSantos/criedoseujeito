package tenant

import (
	"context"
	"crypto/rand"
	"errors"
	"maps"
	"net/mail"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/plans"
)

// Where a shop came from.
const (
	SourceSelf  = "SELF"  // signed up on the public page
	SourceAdmin = "ADMIN" // created by the platform's staff
)

// ErrEmailTaken is a signup with an email that already has an account. The
// account is never reused, so a signup cannot take over someone else's login.
var ErrEmailTaken = errors.New("tenant: email already has an account")

// ErrSlugTaken is a signup whose chosen address someone else got after it was shown as free.
var ErrSlugTaken = errors.New("tenant: address taken")

var slugEnding = regexp.MustCompile(`^[a-z0-9]{1,5}$`)

// ChosenSlug says whether a signup may ask for this address for a shop of this name: the name's own, or one of the
// ones offered when that is taken (NthSlug). Any other address is chosen later, by the owner, in the panel.
func ChosenSlug(name, slug string) bool {
	base := SlugFor(name)
	ending, numbered := strings.CutPrefix(slug, base+"-")
	return ValidSlug(slug) && (slug == base || numbered && slugEnding.MatchString(ending))
}

// Signup is what it takes to open a shop. The password arrives hashed.
type Signup struct {
	Details
	ShopName, OwnerName, Email, PasswordHash, Source string
}

var slugShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// reserved are addresses the platform itself uses, or could later: a shop never
// takes them, so a customer's link cannot be mistaken for a page of the system.
var reserved = map[string]bool{
	"painel": true, "admin": true, "cadastro": true, "api": true, "assets": true, "app": true,
	"healthz": true, "readyz": true, "login": true, "entrar": true, "sair": true, "www": true,
	"suporte": true, "ajuda": true, "planos": true, "preco": true, "precos": true, "termos": true,
	"privacidade": true, "conta": true, "loja": true, "lojas": true, "vitrine": true, "criedoseujeito": true, "meucake": true, "static": true, "public": true, "status": true, "blog": true,
	// The assistants' addresses (decision 0066), and the public search between shops (decision 0067).
	"mcp": true, "oauth": true, "encontre": true,
	// The supplier's portal (decision 0073) and the developers' pages (0075).
	"fornecedor": true, "desenvolvedores": true,
}

// Reserved lists the addresses no new shop takes, in order.
func Reserved() []string {
	out := slices.Collect(maps.Keys(reserved))
	slices.Sort(out)
	return out
}

// NewlyReserved are the ones reserved after shops could already have them: a shop found at one, now or before,
// must change its address before the routes of the same name are published.
var NewlyReserved = []string{"desenvolvedores", "encontre", "fornecedor", "mcp", "oauth"}

// Slugify turns a shop's name into an address: lower case, no accents, words
// joined by hyphens, at most 60 characters. It may come out empty.
func Slugify(name string) string {
	var b strings.Builder
	for _, r := range strings.ToLower(name) {
		switch {
		case r >= 'a' && r <= 'z', r >= '0' && r <= '9':
			b.WriteRune(r)
		case strings.ContainsRune("áàâãäå", r):
			b.WriteByte('a')
		case strings.ContainsRune("éèêë", r):
			b.WriteByte('e')
		case strings.ContainsRune("íìîï", r):
			b.WriteByte('i')
		case strings.ContainsRune("óòôõö", r):
			b.WriteByte('o')
		case strings.ContainsRune("úùûü", r):
			b.WriteByte('u')
		case r == 'ç':
			b.WriteByte('c')
		case r == 'ñ':
			b.WriteByte('n')
		default:
			b.WriteByte('-')
		}
	}
	s := strings.Trim(regexp.MustCompile(`-+`).ReplaceAllString(b.String(), "-"), "-")
	if len(s) > 50 { // room for a suffix
		s = strings.Trim(s[:50], "-")
	}
	return s
}

// The labels of the domain, then an ending of letters: "a@b.c", "a@-x.com" and "a@x..com" are no one's address.
var emailShape = regexp.MustCompile(`^[a-z0-9!#$%&'*+/=?^_{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$`)

// realName says whether a name reads as one: it has a letter, at least two letters or digits, and begins with one
// of them.
func realName(name string) bool {
	letters, others := 0, 0
	for i, r := range name {
		switch {
		case unicode.IsLetter(r):
			letters++
		case unicode.IsDigit(r):
			others++
		case i == 0:
			return false
		}
	}
	return letters >= 1 && letters+others >= 2
}

// Check validates what a person typed; the first problem comes back as a FieldError.
func (in *Signup) Check() error {
	var err error
	in.OwnerName = strings.Join(strings.Fields(in.OwnerName), " ")
	if in.ShopName, err = CheckShopName(in.ShopName); err != nil {
		return err
	}
	if utf8.RuneCountInString(in.OwnerName) > 80 || in.OwnerName != "" && !realName(in.OwnerName) || strings.ContainsFunc(in.OwnerName, unicode.IsControl) {
		return &FieldError{"ownerName", "Confira o seu nome, ou deixe em branco."}
	}
	if in.Email, err = CheckEmail(in.Email); err != nil {
		return err
	}
	return nil
}

// CheckShopName tidies and validates the name of a shop.
func CheckShopName(name string) (string, error) {
	name = strings.Join(strings.Fields(name), " ")
	if n := utf8.RuneCountInString(name); n < 2 || n > 80 {
		return name, &FieldError{"shopName", "Informe o nome da sua loja (2 a 80 letras)."}
	}
	if !realName(name) || Slugify(name) == "" || strings.ContainsFunc(name, unicode.IsControl) {
		return name, &FieldError{"shopName", "O nome da loja precisa começar por letra ou número e ter pelo menos duas."}
	}
	return name, nil
}

// CheckEmail tidies and validates an e-mail address.
func CheckEmail(email string) (string, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	addr, err := mail.ParseAddress(email)
	if err != nil || addr.Address != email || len(email) > 254 || !emailShape.MatchString(email) {
		return email, &FieldError{"email", "Informe um e-mail válido, como nome@provedor.com."}
	}
	return email, nil
}

// SlugFor is the address a shop of this name starts from.
func SlugFor(name string) string {
	base := Slugify(name)
	if reserved[base] || !slugShape.MatchString(base) {
		base += "-doces"
	}
	return base
}

// ValidSlug says whether an address may be chosen for a shop.
func ValidSlug(slug string) bool {
	return len(slug) >= 2 && len(slug) <= 60 && slugShape.MatchString(slug) && !reserved[slug]
}

// NthSlug is the address to try on the given attempt, from 0: the base, then base-2 to base-6, then a random ending.
func NthSlug(base string, attempt int) string {
	switch {
	case attempt == 0:
		return base
	case attempt < 6:
		return base + "-" + strconv.Itoa(attempt+1)
	}
	return base + "-" + strings.ToLower(rand.Text()[:5])
}

// Details is what the registration of a person or a company adds to a signup.
type Details struct {
	// NewUserID is the id the new owner will have: their password was hashed with it (decision 0045).
	NewUserID string `json:"newUserId,omitempty"`
	Kind      string `json:"kind,omitempty"` // PF or PJ
	CNPJ      string `json:"cnpj,omitempty"`
	Phone     string `json:"phone,omitempty"` // E.164
	// Address is the one the person saw as free and asked for; empty takes the first free one of the name.
	Address string `json:"address,omitempty"`
	// LegalName is what the public register answered, never what was typed.
	LegalName     string `json:"legalName,omitempty"`
	TermsVersion  string `json:"termsVersion,omitempty"`
	EmailVerified bool   `json:"emailVerified,omitempty"`
	// Unpublished keeps the shop private until its owner asks to publish it.
	Unpublished bool `json:"unpublished,omitempty"`
}

// TermsVersion is the date of the terms and privacy policy in force; it goes with each acceptance.
const TermsVersion = "2026-12-24"

// CheckSelf validates what a person signing up must give beyond the shop's name and e-mail.
func (in *Signup) CheckSelf() error {
	if in.Kind != "PF" && in.Kind != "PJ" {
		return &FieldError{"kind", "Escolha se o negócio é de pessoa física ou jurídica."}
	}
	if err := in.Check(); err != nil {
		return err
	}
	if in.Address != "" && !ChosenSlug(in.ShopName, in.Address) {
		return &FieldError{"slug", "Esse endereço não corresponde ao nome da loja. Confira e tente de novo."}
	}
	if len(strings.Fields(in.OwnerName)) < 2 {
		return &FieldError{"ownerName", "Informe seu nome completo."}
	}
	phone, err := NormalizeWhatsapp(in.Phone)
	if err != nil || phone == "" {
		return &FieldError{"phone", "Informe o celular com DDD, ex.: (99) 9 9999-9999."}
	}
	in.Phone = phone
	if in.Kind == "PF" {
		in.CNPJ, in.LegalName = "", ""
		return nil
	}
	doc, err := NormalizeDocument(in.CNPJ)
	if err != nil || len(doc) != 14 {
		return &FieldError{"cnpj", "Confira o CNPJ: ele tem 14 posições e os dois últimos números conferem os demais."}
	}
	in.CNPJ = doc
	return nil
}

// Register opens a shop and its owner in one step, choosing a free address from
// the name ("Doces da Ana" becomes doces-da-ana, then doces-da-ana-2…). It
// returns the address. The writing runs with the platform role, so the shop's
// own role still cannot create shops or users.
func Register(ctx context.Context, pool *pgxpool.Pool, in Signup) (string, error) {
	if err := in.Check(); err != nil {
		return "", err
	}
	base := SlugFor(in.ShopName)
	planVersion, err := plans.DefaultVersion(ctx, pool)
	if err != nil {
		return "", err
	}
	for attempt := 0; attempt < 8; attempt++ {
		slug := NthSlug(base, attempt)
		if in.Address != "" {
			slug = in.Address
		}
		err := db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
			_, err := OpenShop(ctx, tx, Shop{Slug: slug, Name: in.ShopName, OwnerName: in.OwnerName, Email: in.Email,
				PasswordHash: in.PasswordHash, Source: in.Source, Details: in.Details}, planVersion)
			return err
		})
		var pg *pgconn.PgError
		if errors.As(err, &pg) && pg.Code == "23505" {
			if strings.Contains(pg.ConstraintName, "slug") {
				if in.Address != "" {
					return "", ErrSlugTaken
				}
				continue // someone has the address: try the next
			}
			return "", ErrEmailTaken
		}
		if err != nil {
			return "", err
		}
		return slug, nil
	}
	return "", errors.New("tenant: no free address for the shop")
}
