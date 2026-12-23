// Command admin is the back end of the platform's administration
// (decision 0038).
package main

import (
	"criedoseujeito/api/internal/httpapi/admin"
	"criedoseujeito/api/internal/program"
)

func main() { program.Main("admin", admin.Register) }
