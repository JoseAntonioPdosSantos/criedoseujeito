// Package phone handles the forms a WhatsApp number can take.
package phone

import "strings"

// Variants returns the number (E.164) and, for Brazilian mobiles, the form
// with or without the ninth digit: older WhatsApp accounts lack it.
func Variants(e164 string) []string {
	v := []string{e164}
	if !strings.HasPrefix(e164, "+55") {
		return v
	}
	switch {
	// Only a mobile had the eight digit form, and they started at 6: anything else after the 9 has no other form,
	// or it would be taken for a landline.
	case len(e164) == 14 && e164[5] == '9' && e164[6] >= '6':
		v = append(v, e164[:5]+e164[6:])
	case len(e164) == 13 && e164[5] >= '6':
		v = append(v, e164[:5]+"9"+e164[5:])
	}
	return v
}
