package phone

import (
	"slices"
	"testing"
)

func TestVariants(t *testing.T) {
	for in, want := range map[string][]string{
		"+5581987654321": {"+5581987654321", "+558187654321"},
		"+558187654321":  {"+558187654321", "+5581987654321"},
		"+558134567890":  {"+558134567890"},  // landline: never turned into a mobile
		"+5581934567890": {"+5581934567890"}, // a new mobile: dropping the 9 would name that landline
		"+14155552671":   {"+14155552671"},
	} {
		if got := Variants(in); !slices.Equal(got, want) {
			t.Errorf("Variants(%s) = %v, want %v", in, got, want)
		}
	}
}
