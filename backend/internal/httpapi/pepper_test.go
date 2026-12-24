package httpapi_test

import "criedoseujeito/api/internal/identity"

// A secret of the tests only.
func init() {
	if err := identity.UsePepper("segredo-so-dos-testes-0123456789abcdef"); err != nil {
		panic(err)
	}
}
