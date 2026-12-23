// Command usuario is the back end of the customer's app: ordering a cake and the account
// (decision 0038).
package main

import (
	"criedoseujeito/api/internal/httpapi/usuario"
	"criedoseujeito/api/internal/program"
)

func main() { program.Main("usuario", usuario.Register) }
