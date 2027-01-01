package main

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"criedoseujeito/api/internal/connect"
)

// connectAdmin is the review of developers' applications (decision 0075).
func connectAdmin(ctx context.Context, args []string) error {
	const use = "use: ferramentas connect list | approve ID | suspend ID REASON | restore ID"
	if len(args) < 1 {
		return errors.New(use)
	}
	pool, err := appPool(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	switch {
	case args[0] == "list":
		list, err := connect.All(ctx, pool)
		for _, a := range list {
			fmt.Printf("%s  %-9s  %q  permissões: %s\n  finalidade: %s\n  privacidade: %s  suporte: %s\n  volta: %s\n",
				a.ID, a.Status, a.Name, strings.Join(a.Scopes, " "), a.Purpose, a.PrivacyURL, a.SupportEmail, strings.Join(a.RedirectURIs, " "))
		}
		return err
	case args[0] == "approve" && len(args) == 2:
		client, err := connect.Approve(ctx, pool, args[1])
		if err == nil {
			fmt.Println("aprovado; client_id:", client)
		}
		return err
	case args[0] == "suspend" && len(args) == 3:
		return connect.Suspend(ctx, pool, args[1], args[2])
	case args[0] == "restore" && len(args) == 2:
		return connect.Restore(ctx, pool, args[1])
	}
	return errors.New(use)
}
