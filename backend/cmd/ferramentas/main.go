// Command ferramentas runs the administrative tasks: migrations, shops, administrators and catalogues.
// The sites are other programs, one for each area (decision 0038).
package main

import (
	"bytes"
	"context"
	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/contracts"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/process"
	"criedoseujeito/api/internal/regmonitor"
	"criedoseujeito/api/internal/retention"
	"criedoseujeito/api/internal/tenant"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "ferramentas:", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, args []string) error {
	if len(args) == 0 {
		return errors.New("use: ferramentas migrate | create-shop | create-admin | load-catalog | fold-presets | contracts | switch | guide-monitor | wa-retention | mcp-client | mcp-block | reserved-addresses | discover")
	}
	switch args[0] {
	case "migrate":
		url, err := process.Env("MC_MIGRATE_DATABASE_URL")
		if err != nil {
			return err
		}
		return db.Migrate(ctx, url)
	case "create-shop":
		return createShop(ctx, args[1:])
	case "create-admin":
		return createAdmin(ctx, args[1:])
	case "load-catalog":
		return loadCatalog(ctx, args[1:])
	case "fold-presets":
		return foldPresets(ctx, args[1:])
	case "contracts":
		return openContracts(ctx, args[1:])
	case "switch":
		return switchFeature(ctx, args[1:])
	case "guide-monitor":
		return guideMonitor(ctx, args[1:])
	case "wa-retention":
		return waRetention(ctx, args[1:])
	case "mcp-client":
		return mcpClient(ctx, args[1:])
	case "discover":
		return discoverAdmin(ctx, args[1:])
	case "reserved-addresses":
		return reservedAddresses(ctx)
	case "supplier":
		return supplierAdmin(ctx, args[1:])
	case "connect":
		return connectAdmin(ctx, args[1:])
	case "group-lot":
		return groupLot(ctx, args[1:])
	case "rfq-hold":
		return rfqHold(ctx, args[1:])
	case "mcp-block":
		return mcpBlock(ctx, args[1:])
	}
	return fmt.Errorf("unknown command %q", args[0])
}

// createShop takes the password from MC_SHOP_PASSWORD, never from a flag; when
// it is empty one is generated and printed once.
func createShop(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("create-shop", flag.ContinueOnError)
	slug := flags.String("slug", "", "shop address, e.g. primeiro-pedaco")
	name := flags.String("name", "", "shop name")
	email := flags.String("email", "", "owner's email")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *slug == "" || *name == "" || *email == "" {
		return errors.New("create-shop needs -slug, -name and -email")
	}
	url, err := process.Env("MC_MIGRATE_DATABASE_URL")
	if err != nil {
		return err
	}
	password := os.Getenv("MC_SHOP_PASSWORD")
	generated := password == ""
	if generated {
		password = identity.Generate()
	}
	if err := identity.UsePepper(os.Getenv("MC_PASSWORD_PEPPER")); err != nil {
		return err
	}
	userID := identity.NewUserID()
	hash, err := identity.HashPassword(userID, password)
	if err != nil {
		return err
	}
	if err := tenant.CreateShop(ctx, url, *slug, *name, *email, userID, hash); err != nil {
		return err
	}
	fmt.Printf("loja %q criada; dona: %s\n", *name, *email)
	if generated {
		fmt.Printf("senha gerada (guarde agora, ela não será mostrada de novo): %s\n", password)
	}
	return nil
}

// createAdmin makes an administrator of the platform. Like create-shop, the
// password comes from MC_ADMIN_PASSWORD or is generated and shown once.
func createAdmin(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("create-admin", flag.ContinueOnError)
	email := flags.String("email", "", "administrator's email")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *email == "" {
		return errors.New("create-admin needs -email")
	}
	url, err := process.Env("MC_MIGRATE_DATABASE_URL")
	if err != nil {
		return err
	}
	password := os.Getenv("MC_ADMIN_PASSWORD")
	generated := password == ""
	if generated {
		password = identity.Generate()
	}
	if err := identity.UsePepper(os.Getenv("MC_PASSWORD_PEPPER")); err != nil {
		return err
	}
	userID := identity.NewUserID()
	hash, err := identity.HashPassword(userID, password)
	if err != nil {
		return err
	}
	created, err := tenant.CreateAdmin(ctx, url, *email, userID, hash)
	if err != nil {
		return err
	}
	if !created {
		fmt.Printf("%s já tinha conta e agora também administra a plataforma (a senha continua a mesma)\n", *email)
		return nil
	}
	fmt.Printf("administrador criado: %s\n", *email)
	if generated {
		fmt.Printf("senha gerada (guarde agora, ela não será mostrada de novo): %s\n", password)
	}
	return nil
}

// loadCatalog replaces a shop's draft by the catalogue of a file. It never
// publishes: that is the confectioner's decision, in the panel.
func loadCatalog(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("load-catalog", flag.ContinueOnError)
	slug := flags.String("slug", "", "shop address")
	file := flags.String("file", "", "catalogue in JSON")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *slug == "" || *file == "" {
		return errors.New("load-catalog needs -slug and -file")
	}
	raw, err := os.ReadFile(*file)
	if err != nil {
		return err
	}
	var doc catalog.Document
	strict := json.NewDecoder(bytes.NewReader(raw))
	strict.DisallowUnknownFields()
	if err := strict.Decode(&doc); err != nil {
		return fmt.Errorf("read %s: %w", *file, err)
	}
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	var tenantID string
	if err := pool.QueryRow(ctx, `SELECT id FROM tenant WHERE slug = $1`, *slug).Scan(&tenantID); err != nil {
		return fmt.Errorf("shop %q: %w", *slug, err)
	}
	if err := db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		draft, err := catalog.Draft(ctx, tx)
		if err != nil {
			return err
		}
		_, err = catalog.SaveDraft(ctx, tx, draft.Revision, doc)
		return err
	}); err != nil {
		return err
	}
	fmt.Println("rascunho carregado; revise e publique no painel, em Catálogo e preços")
	return nil
}

// foldPresets turns products registered as independent products into presets of
// one product (decision 0031). Without -apply it only shows what would happen
// and changes nothing; with it, the result goes to the shop's draft (never
// published) and the photos are copied to the presets. The old products stay,
// turned off, so orders and references keep working.
func foldPresets(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("fold-presets", flag.ContinueOnError)
	slug := flags.String("slug", "", "shop address")
	into := flags.String("into", "", "id of the product that receives the presets")
	category := flags.String("category", "", "category of the products to fold")
	except := flags.String("except", "", "ids of products to leave as they are, separated by commas")
	apply := flags.Bool("apply", false, "save to the draft (default: only show the plan)")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *slug == "" || *into == "" || *category == "" {
		return errors.New("fold-presets needs -slug, -into and -category")
	}
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	var tenantID string
	if err := pool.QueryRow(ctx, `SELECT id FROM tenant WHERE slug = $1`, *slug).Scan(&tenantID); err != nil {
		return fmt.Errorf("shop %q: %w", *slug, err)
	}
	return db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		draft, err := catalog.Draft(ctx, tx)
		if err != nil {
			return err
		}
		doc := draft.Document
		items, err := doc.FoldIntoPresets(*into, *category, strings.FieldsFunc(*except, func(r rune) bool { return r == ',' || r == ' ' })...)
		if err != nil {
			return err
		}
		var ids []string
		for _, it := range items {
			if it.Folded {
				ids = append(ids, it.ID)
				fmt.Printf("  vira modelo : %s (%s)\n", it.Name, it.ID)
			} else {
				fmt.Printf("  fica como está: %s (%s): %s\n", it.Name, it.ID, it.Why)
			}
		}
		var withPhoto int
		if err := tx.QueryRow(ctx, `SELECT count(DISTINCT product_id) FROM product_image WHERE state = 'published' AND octet_length(content) > 0 AND product_id = ANY($1)`, ids).Scan(&withPhoto); err != nil {
			return err
		}
		fmt.Printf("%d produto(s) viram modelos de %q; %d foto(s) serão copiadas; os produtos antigos ficam desligados, não apagados.\n", len(ids), *into, withPhoto)
		if !*apply {
			fmt.Println("simulação: nada foi alterado. Use -apply para gravar no rascunho.")
			return nil
		}
		if _, err := catalog.SaveDraft(ctx, tx, draft.Revision, doc); err != nil {
			return err
		}
		// The photo of each folded product becomes the main photo of its preset (a draft, like any new photo).
		if _, err := tx.Exec(ctx, `
			INSERT INTO product_image (tenant_id, product_id, state, content, width, height)
			SELECT tenant_id, $1 || '.' || product_id, 'draft', content, width, height FROM product_image
			WHERE state = 'published' AND octet_length(content) > 0 AND product_id = ANY($2)
			ON CONFLICT DO NOTHING`, *into, ids); err != nil {
			return err
		}
		fmt.Println("gravado no rascunho; revise e publique no painel, em Catálogo e preços")
		return nil
	})
}

// openContracts writes down the contract of the shops from before contracts (decision 0051). Without -apply it only
// lists them and changes nothing.
func openContracts(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("contracts", flag.ContinueOnError)
	apply := flags.Bool("apply", false, "open the contracts (default: only list them)")
	if err := flags.Parse(args); err != nil {
		return err
	}
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	list, err := contracts.Backfill(ctx, pool, clock.Today(), !*apply)
	if err != nil {
		return err
	}
	for _, shop := range list {
		fmt.Printf("%s\tplano %s\t%d centavos\n", shop.Slug, shop.Plan, shop.PriceCents)
	}
	if *apply {
		fmt.Printf("%d contrato(s) aberto(s), sem nenhum aceite registrado\n", len(list))
	} else {
		fmt.Printf("%d loja(s) sem contrato; nada foi gravado (use -apply)\n", len(list))
	}
	return nil
}

// The switches that can be turned off at once, by the name typed (decisions 0058 and 0061).
var switches = map[string]string{
	"gifts": "gifts", "health": "health", "guide": "guide", "guide-monitor": "guide_monitor",
	"space": containment.Space, "platform-proof": containment.PlatformProof, "number-change": containment.NumberChange,
	"personal": feature.Personal, "protect": feature.Protect, "growth": feature.Growth, "rfq": feature.RFQ, "events": feature.Events,
	"supply": feature.Supply, "supply-group": feature.SupplyGroup, "intelligence": feature.Intelligence, "connect": feature.Connect,
}

// switchFeature turns a function off at once, or gives it back to the environment.
func switchFeature(ctx context.Context, args []string) error {
	if len(args) != 2 || switches[args[0]] == "" || (args[1] != "off" && args[1] != "env") {
		return errors.New("use: ferramentas switch gifts|health|guide|guide-monitor|space|platform-proof|number-change|personal|protect|growth|rfq|events|supply|supply-group|intelligence|connect off|env")
	}
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	return gift.Switch(ctx, pool, switches[args[0]], args[1] == "off")
}

// guideMonitor runs the regulatory monitor once, over fixtures: there is no reader of the network. It is off unless
// MC_FEATURE_GUIDE_MONITOR is on and it was not switched off. It publishes nothing.
func guideMonitor(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("guide-monitor", flag.ContinueOnError)
	fixtures := flags.String("fixtures", "", "folder with *.json fixtures")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *fixtures == "" {
		return errors.New("guide-monitor needs -fixtures: reading a real source is not authorised")
	}
	if !regmonitor.Enabled() {
		return errors.New("guide-monitor is off (MC_FEATURE_GUIDE_MONITOR)")
	}
	url, err := process.Env("MC_DATABASE_URL")
	if err != nil {
		return err
	}
	pool, err := db.Open(ctx, url)
	if err != nil {
		return err
	}
	defer pool.Close()
	var off bool
	if err := pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM platform_switch WHERE feature = 'guide_monitor' AND off)`).Scan(&off); err != nil {
		return err
	}
	if off {
		return errors.New("guide-monitor is switched off")
	}
	result, err := regmonitor.Run(ctx, pool, regmonitor.Fixtures{FS: os.DirFS(*fixtures)}, time.Second)
	if err != nil {
		return err
	}
	dossiers, err := regmonitor.Investigate(ctx, pool)
	if err != nil {
		return err
	}
	fmt.Printf("%d novo(s) para a curadoria, %d já conhecido(s), %d recusado(s), %d fonte(s) sem leitura, %d dossiê(s) para revisão humana\n",
		result.New, result.Same, result.Refused, result.Failed, dossiers)
	return nil
}

// waRetention only reports: no time limit was decided for the WhatsApp store, and nothing is deleted.
func waRetention(ctx context.Context, args []string) error {
	flags := flag.NewFlagSet("wa-retention", flag.ContinueOnError)
	days := flags.Int("days", 0, "limit to try, in days")
	limit := flags.Int("limit", 10000, "most rows per table")
	if err := flags.Parse(args); err != nil {
		return err
	}
	url, err := process.Env("MC_CHAT_DATABASE_URL")
	if err != nil {
		return err
	}
	conn, err := pgx.Connect(ctx, url)
	if err != nil {
		return err
	}
	defer conn.Close(ctx)
	report, err := retention.WhatsAppReport(ctx, conn, time.Duration(*days)*24*time.Hour, *limit, time.Now())
	if err != nil {
		return err
	}
	fmt.Println("simulação: nada é apagado")
	for _, t := range report {
		dated := "sem data"
		if t.Dated {
			dated = fmt.Sprintf("sairiam %d", t.WouldDelete)
		}
		fmt.Printf("%s\tlinhas %d\tcom número %d\tcom + %d\t%s\n", t.Table, t.Rows, t.Numbers, t.Plus, dated)
	}
	return nil
}
