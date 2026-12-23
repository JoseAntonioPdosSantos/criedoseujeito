// Command painel is the back end of the confectioner's panel, signup and import
// (decision 0038).
package main

import (
	"criedoseujeito/api/internal/httpapi/painel"
	"criedoseujeito/api/internal/program"
)

func main() { program.Main("painel", painel.Register) }
