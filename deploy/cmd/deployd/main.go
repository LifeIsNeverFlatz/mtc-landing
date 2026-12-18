package main

import (
	"os"

	"deployd/internal/cli"
)

func main() {
	os.Exit(cli.Execute(os.Args[1:]))
}
