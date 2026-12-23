// Command loja is the back end of the shop's public page
// (decision 0038).
package main

import (
	"criedoseujeito/api/internal/httpapi/loja"
	"criedoseujeito/api/internal/program"
)

func main() { program.Main("loja", loja.Register) }
