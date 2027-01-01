package discover

import (
	"strconv"
	"strings"
)

// Reais writes cents as Brazilians read money.
func Reais(cents int64) string {
	sign := ""
	if cents < 0 {
		sign, cents = "-", -cents
	}
	whole := strconv.FormatInt(cents/100, 10)
	for i := len(whole) - 3; i > 0; i -= 3 {
		whole = whole[:i] + "." + whole[i:]
	}
	return sign + "R$ " + whole + "," + strings.TrimPrefix(strconv.FormatInt(100+cents%100, 10), "1")
}
