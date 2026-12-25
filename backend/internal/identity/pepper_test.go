package identity

// A secret of the tests only.
func init() {
	if err := UsePepper("segredo-so-dos-testes-0123456789abcdef"); err != nil {
		panic(err)
	}
}
