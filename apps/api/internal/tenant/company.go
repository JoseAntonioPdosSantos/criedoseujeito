package tenant

import (
	"context"
	"net/mail"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// Company is what the owner registers about the business: who it is, how to reach it and
// where it is. The document and the address are private; the address is shown on the
// shop's page only when the owner chooses (AddressPublic).
type Company struct {
	LegalName         string `json:"legalName"`       // razão social, or the person's full name
	ResponsibleName   string `json:"responsibleName"` // who answers for the shop
	Document          string `json:"document"`        // CPF or CNPJ, digits only
	ContactEmail      string `json:"contactEmail"`
	ContactPhone      string `json:"contactPhone"` // E.164
	City              string `json:"city"`
	AddressZip        string `json:"addressZip"` // CEP, 8 digits
	AddressStreet     string `json:"addressStreet"`
	AddressNumber     string `json:"addressNumber"`
	AddressComplement string `json:"addressComplement"`
	AddressDistrict   string `json:"addressDistrict"`
	AddressState      string `json:"addressState"` // UF
	AddressPublic     bool   `json:"addressPublic"`
}

// GetCompany reads the company data of the transaction's tenant.
func GetCompany(ctx context.Context, tx pgx.Tx) (Company, error) {
	var c Company
	err := tx.QueryRow(ctx, `
		SELECT coalesce(legal_name, ''), coalesce(responsible_name, ''), coalesce(document, ''), coalesce(contact_email, ''),
		       coalesce(contact_phone, ''), coalesce(city, ''), coalesce(address_zip, ''), coalesce(address_street, ''),
		       coalesce(address_number, ''), coalesce(address_complement, ''), coalesce(address_district, ''),
		       coalesce(address_state, ''), coalesce(address_public, false)
		FROM store_profile WHERE tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`).
		Scan(&c.LegalName, &c.ResponsibleName, &c.Document, &c.ContactEmail, &c.ContactPhone, &c.City, &c.AddressZip,
			&c.AddressStreet, &c.AddressNumber, &c.AddressComplement, &c.AddressDistrict, &c.AddressState, &c.AddressPublic)
	if err == pgx.ErrNoRows {
		return Company{}, nil
	}
	return c, err
}

// SaveCompany validates and stores the company data. A field with a problem comes back as a FieldError.
func SaveCompany(ctx context.Context, tx pgx.Tx, c Company) (Company, error) {
	c, err := NormalizeCompany(c)
	if err != nil {
		return c, err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO store_profile (tenant_id, legal_name, responsible_name, document, contact_email, contact_phone, city,
		  address_zip, address_street, address_number, address_complement, address_district, address_state, address_public)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
		ON CONFLICT (tenant_id) DO UPDATE SET
		  legal_name = excluded.legal_name, responsible_name = excluded.responsible_name, document = excluded.document,
		  contact_email = excluded.contact_email, contact_phone = excluded.contact_phone, city = excluded.city,
		  address_zip = excluded.address_zip, address_street = excluded.address_street, address_number = excluded.address_number,
		  address_complement = excluded.address_complement, address_district = excluded.address_district,
		  address_state = excluded.address_state, address_public = excluded.address_public, updated_at = now()`,
		c.LegalName, c.ResponsibleName, c.Document, c.ContactEmail, c.ContactPhone, c.City, c.AddressZip, c.AddressStreet,
		c.AddressNumber, c.AddressComplement, c.AddressDistrict, c.AddressState, c.AddressPublic)
	return c, err
}

var states = map[string]bool{}

func init() {
	for _, uf := range strings.Fields("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO") {
		states[uf] = true
	}
}

var nonDigits = regexp.MustCompile(`\D`)

// NormalizeCompany trims and checks every field.
func NormalizeCompany(c Company) (Company, error) {
	for _, f := range []struct {
		name  string
		value *string
		max   int
	}{
		{"legalName", &c.LegalName, 120}, {"responsibleName", &c.ResponsibleName, 80}, {"city", &c.City, 80},
		{"addressStreet", &c.AddressStreet, 120}, {"addressNumber", &c.AddressNumber, 20},
		{"addressComplement", &c.AddressComplement, 60}, {"addressDistrict", &c.AddressDistrict, 80},
	} {
		*f.value = strings.TrimSpace(*f.value)
		if utf8.RuneCountInString(*f.value) > f.max || strings.ContainsFunc(*f.value, unicode.IsControl) {
			return c, &FieldError{f.name, "texto longo demais ou com caracteres inválidos"}
		}
	}
	var err error
	if c.Document, err = NormalizeDocument(c.Document); err != nil {
		return c, err
	}
	c.ContactEmail = strings.ToLower(strings.TrimSpace(c.ContactEmail))
	if c.ContactEmail != "" {
		addr, err := mail.ParseAddress(c.ContactEmail)
		if err != nil || addr.Address != c.ContactEmail || len(c.ContactEmail) > 254 || !strings.Contains(c.ContactEmail[strings.LastIndex(c.ContactEmail, "@"):], ".") {
			return c, &FieldError{"contactEmail", "informe um e-mail válido"}
		}
	}
	if c.ContactPhone, err = NormalizeWhatsapp(c.ContactPhone); err != nil {
		return c, &FieldError{"contactPhone", "informe DDD e número, ex.: (67) 3321-1234"}
	}
	if c.AddressZip != "" {
		c.AddressZip = nonDigits.ReplaceAllString(c.AddressZip, "")
		if len(c.AddressZip) != 8 {
			return c, &FieldError{"addressZip", "o CEP tem 8 números"}
		}
	}
	c.AddressState = strings.ToUpper(strings.TrimSpace(c.AddressState))
	if c.AddressState != "" && !states[c.AddressState] {
		return c, &FieldError{"addressState", "use a sigla do estado, ex.: MS"}
	}
	if c.AddressPublic && (c.AddressStreet == "" || c.City == "") {
		return c, &FieldError{"addressPublic", "para mostrar o endereço na página, informe a rua e a cidade"}
	}
	return c, nil
}

// NormalizeDocument accepts a CPF (11 digits) or a CNPJ (14 characters: digits, or letters and
// digits for the alphanumeric CNPJ), with or without dots, slash and dash, and returns it without
// them, in capitals. The check digits must be right; a repeated sequence is refused.
func NormalizeDocument(input string) (string, error) {
	input = strings.TrimSpace(input)
	if input == "" {
		return "", nil
	}
	bad := &FieldError{"document", "informe um CPF ou CNPJ válido"}
	var b strings.Builder
	for _, r := range strings.ToUpper(input) {
		switch {
		case r >= '0' && r <= '9', r >= 'A' && r <= 'Z':
			b.WriteRune(r)
		case strings.ContainsRune(".-/ ", r):
		default:
			return "", bad
		}
	}
	d := b.String()
	switch {
	case len(d) == 11 && nonDigits.ReplaceAllString(d, "") == d && validCPF(d), len(d) == 14 && validCNPJ(d):
		return d, nil
	}
	return "", bad
}

// digitsOf gives each character its value: a digit is itself, a letter is its code minus 48
// (A is 17), as the alphanumeric CNPJ defines.
func digitsOf(s string) []int {
	out := make([]int, len(s))
	for i := 0; i < len(s); i++ {
		out[i] = int(s[i]) - 48
	}
	return out
}

func allSame(s string) bool { return strings.Count(s, s[:1]) == len(s) }

func validCPF(s string) bool {
	if allSame(s) {
		return false
	}
	d := digitsOf(s)
	for n := 9; n <= 10; n++ {
		sum := 0
		for i := 0; i < n; i++ {
			sum += d[i] * (n + 1 - i)
		}
		check := sum * 10 % 11 % 10
		if d[n] != check {
			return false
		}
	}
	return true
}

func validCNPJ(s string) bool {
	if allSame(s) {
		return false
	}
	d := digitsOf(s)
	if d[12] > 9 || d[13] > 9 { // the check digits are always numbers
		return false
	}
	weights := [][]int{{5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2}, {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2}}
	for k, w := range weights {
		sum := 0
		for i, x := range w {
			sum += d[i] * x
		}
		r := sum % 11
		check := 0
		if r >= 2 {
			check = 11 - r
		}
		if d[12+k] != check {
			return false
		}
	}
	return true
}

// FormatAddress is the address as one line for a customer: "Rua X, 12 - Bairro, Cidade/UF".
// Empty when there is not enough to say.
func (c Company) FormatAddress() string {
	if c.AddressStreet == "" {
		return ""
	}
	line := c.AddressStreet
	if c.AddressNumber != "" {
		line += ", " + c.AddressNumber
	}
	if c.AddressComplement != "" {
		line += " (" + c.AddressComplement + ")"
	}
	if c.AddressDistrict != "" {
		line += " - " + c.AddressDistrict
	}
	place := c.City
	if c.AddressState != "" {
		if place != "" {
			place += "/"
		}
		place += c.AddressState
	}
	if place != "" {
		line += ", " + place
	}
	return line
}
