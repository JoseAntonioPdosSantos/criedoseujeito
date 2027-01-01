package painel

import (
	"net/http"
	"strconv"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/product"
)

// Technical sheets and recipes (decision 0034, delivery 3A). Private like the rest of the costs:
// owner only, the shop comes from the session, nothing here reaches the customer's side. Nothing in
// this file changes the catalogue or any price: a missing sheet never keeps a product from being
// published or sold.

// sheetTarget checks that the component a sheet is for exists in the catalogue the shop is editing.
func sheetTarget(t *costing.TargetRef, doc catalog.Document) error {
	if t == nil {
		return &costing.FieldError{Field: "target", Message: "Escolha o componente do produto"}
	}
	var pt *product.Type
	for i := range doc.ProductTypes {
		if doc.ProductTypes[i].ID == t.ProductID {
			pt = &doc.ProductTypes[i]
		}
	}
	missing := &costing.FieldError{Field: "target", Message: "Este componente não existe mais no catálogo"}
	if pt == nil {
		return missing
	}
	if t.AttrID == "" {
		return nil // the product's own base
	}
	for _, a := range pt.Attributes {
		if a.ID != t.AttrID {
			continue
		}
		for _, o := range a.Options {
			if o.ID != t.OptionID {
				continue
			}
			columns := pt.SizeColumns()
			switch {
			case o.Charge == product.BySize && !slicesContains(columns, t.Column):
				return &costing.FieldError{Field: "target", Message: "Escolha para qual tamanho é a ficha"}
			case o.Charge != product.BySize && t.Column != "":
				return &costing.FieldError{Field: "target", Message: "Esta opção não tem preço por tamanho"}
			}
			return nil
		}
	}
	return missing
}

func slicesContains(list []string, s string) bool {
	for _, x := range list {
		if x == s {
			return true
		}
	}
	return false
}

func (s *server) listSheets(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))
	f := costing.SheetFilter{Kind: costing.Recipe, Query: q.Get("q"), Status: q.Get("status"), Limit: limit, Offset: offset}
	var items []costing.Sheet
	var total int
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		items, total, err = costing.ListSheets(r.Context(), tx, f)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	if f.Limit < 1 || f.Limit > costing.MaxPage {
		f.Limit = 50
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"items": items, "total": total, "limit": f.Limit, "offset": max(f.Offset, 0)})
}

func (s *server) getSheet(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out costing.Sheet
	var changes []costing.SheetChange
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if out, err = costing.GetSheet(r.Context(), tx, r.PathValue("id")); err != nil {
			return err
		}
		changes, err = costing.SheetHistory(r.Context(), tx, out.ID)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"sheet": out, "history": changes})
}

func (s *server) createSheet(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.SheetInput
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Sheet
	err := s.shopTx(r, p, "COST_SHEET_CREATED", func(tx pgx.Tx) error {
		if in.Kind == costing.Target {
			v, err := catalog.Draft(r.Context(), tx)
			if err != nil {
				return err
			}
			if err := sheetTarget(in.Target, v.Document); err != nil {
				return err
			}
		}
		var err error
		out, err = costing.CreateSheet(r.Context(), tx, p.UserID, in)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, out)
}

func (s *server) updateSheet(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.SheetInput
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Sheet
	err := s.shopTx(r, p, "COST_SHEET_UPDATED", func(tx pgx.Tx) (err error) {
		out, err = costing.UpdateSheet(r.Context(), tx, p.UserID, r.PathValue("id"), in)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) setSheetActive(active bool) func(http.ResponseWriter, *http.Request, identity.Principal) {
	action := map[bool]string{true: "COST_SHEET_REACTIVATED", false: "COST_SHEET_DEACTIVATED"}[active]
	return func(w http.ResponseWriter, r *http.Request, p identity.Principal) {
		var out costing.Sheet
		confirmed := confirmBody(r)
		err := s.shopTx(r, p, action, func(tx pgx.Tx) (err error) {
			if !active && !confirmed {
				if err := s.checkNotInUse(r.Context(), tx, costing.RefSheet, r.PathValue("id"), "receita"); err != nil {
					return err
				}
			}
			out, err = costing.SetSheetActive(r.Context(), tx, p.UserID, r.PathValue("id"), active)
			return err
		})
		if err != nil {
			s.costFail(w, r, err)
			return
		}
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

// Summary is what the lists show of a sheet.
type sheetSummary struct {
	ID            string `json:"id"`
	State         string `json:"state"`
	TotalMicro    *int64 `json:"totalMicro"`
	UnitCostMicro *int64 `json:"unitCostMicro"`
	CanonicalUnit string `json:"canonicalUnit"`
	OutputQty     string `json:"outputQty"`
	OutputUnit    string `json:"outputUnit"`
	Manual        bool   `json:"manual"`
}

type columnView struct {
	Key   string        `json:"key"`
	Name  string        `json:"name"`
	Sheet *sheetSummary `json:"sheet"`
}

type optionView struct {
	ID      string       `json:"id"`
	Name    string       `json:"name"`
	Active  bool         `json:"active"`
	Charge  string       `json:"charge"`
	Columns []columnView `json:"columns"`
}

type attributeView struct {
	ID          string       `json:"id"`
	Name        string       `json:"name"`
	Interaction string       `json:"interaction"`
	Active      bool         `json:"active"`
	Options     []optionView `json:"options"`
	// Consumption is how much of each option's sheet goes into a product; nil means the whole sheet.
	Consumption *costing.Consumption `json:"consumption"`
	// SoldByWeight: an option is charged per kg, so a consumption is needed to cost it.
	SoldByWeight bool `json:"soldByWeight"`
}

type productView struct {
	ID         string          `json:"id"`
	Name       string          `json:"name"`
	Active     bool            `json:"active"`
	Base       *sheetSummary   `json:"base"`
	Attributes []attributeView `json:"attributes"`
	Counts     map[string]int  `json:"counts"` // components of the active attributes: total, complete, partial, none
	Pendings   []product.Issue `json:"pendings"`
	Presets    []presetView    `json:"presets"`
	Reference  *referenceView  `json:"reference"`
}

func summarize(sh costing.Sheet) *sheetSummary {
	return &sheetSummary{ID: sh.ID, State: sh.Result.State, TotalMicro: sh.Result.TotalMicro, UnitCostMicro: sh.Result.UnitCostMicro, CanonicalUnit: sh.CanonicalUnit,
		OutputQty: sh.OutputQty, OutputUnit: sh.OutputUnit, Manual: sh.Result.Manual}
}

// targets is every component of the catalogue the shop is editing with the state of its sheet, and the
// sheets whose component is gone.
func (s *server) targets(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var products []productView
	orphans := []costing.Sheet{}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		v, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		sheets, err := costing.Targets(r.Context(), tx)
		if err != nil {
			return err
		}
		byKey := map[costing.TargetRef]costing.Sheet{}
		for _, sh := range sheets {
			byKey[*sh.Target] = sh
		}
		declared, err := costing.Declarations(r.Context(), tx)
		if err != nil {
			return err
		}
		book := costing.NewBook(sheets)
		for _, d := range declared {
			book.Declare(d)
		}
		rules, err := costing.Consumptions(r.Context(), tx)
		if err != nil {
			return err
		}
		chosen, err := costing.References(r.Context(), tx)
		if err != nil {
			return err
		}
		seen := map[costing.TargetRef]bool{}
		for _, pt := range v.Document.ProductTypes {
			pv := productView{ID: pt.ID, Name: pt.Name, Active: pt.Active, Attributes: []attributeView{}, Counts: map[string]int{"total": 0, "complete": 0, "partial": 0, "none": 0}, Pendings: []product.Issue{}, Presets: []presetView{}}
			for _, pr := range pt.Presets {
				pv.Presets = append(pv.Presets, presetView{ID: pr.ID, Name: pr.Name, Active: pr.Active})
			}
			if pt.Active {
				pv.Pendings = costconfig.Pendings(pt, book, rules[pt.ID])
				pv.Reference = reference(pt, chosen[pt.ID], book, rules[pt.ID])
			}
			base := costing.TargetRef{ProductID: pt.ID}
			if sh, ok := byKey[base]; ok {
				pv.Base, seen[base] = summarize(sh), true
			}
			sizeNames := map[string]string{product.ByKilo: "Tamanhos vendidos por quilo"}
			for _, a := range pt.Attributes {
				if a.Interaction == product.Size {
					for _, o := range a.Options {
						sizeNames[o.Column()] = o.Name
					}
				}
			}
			columns := pt.SizeColumns()
			for _, a := range pt.Ordered() {
				av := attributeView{ID: a.ID, Name: a.Name, Interaction: a.Interaction, Active: a.Active, Options: []optionView{}}
				if c, ok := rules[pt.ID][a.ID]; ok {
					av.Consumption = &c
				}
				for _, o := range a.Options {
					av.SoldByWeight = av.SoldByWeight || (o.Active && o.Charge == product.PerKg)
					ov := optionView{ID: o.ID, Name: o.Name, Active: o.Active, Charge: o.Charge, Columns: []columnView{}}
					keys := []string{""}
					if o.Charge == product.BySize {
						keys = columns
					}
					for _, key := range keys {
						ref := costing.TargetRef{ProductID: pt.ID, AttrID: a.ID, OptionID: o.ID, Column: key}
						cv := columnView{Key: key, Name: sizeNames[key]}
						if sh, ok := byKey[ref]; ok {
							cv.Sheet, seen[ref] = summarize(sh), true
						}
						ov.Columns = append(ov.Columns, cv)
						if a.Active && o.Active && pt.Active && a.Interaction != product.Size { // a size has no cost of its own to ask for
							pv.Counts["total"]++
							switch {
							case cv.Sheet == nil || cv.Sheet.State == costing.Unavailable:
								pv.Counts["none"]++
							case cv.Sheet.State == costing.Partial:
								pv.Counts["partial"]++
							default:
								pv.Counts["complete"]++
							}
						}
					}
					av.Options = append(av.Options, ov)
				}
				pv.Attributes = append(pv.Attributes, av)
			}
			products = append(products, pv)
		}
		for _, sh := range sheets {
			if !seen[*sh.Target] {
				orphans = append(orphans, sh)
			}
		}
		return nil
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	if products == nil {
		products = []productView{}
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"products": products, "orphans": orphans})
}

// refs is what a sheet's lines can point at: the shop's active supplies and recipes, compact.
func (s *server) costRefs(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	type ingredientRef struct {
		ID            string       `json:"id"`
		Name          string       `json:"name"`
		Kind          costing.Kind `json:"kind"`
		UnitCostMicro int64        `json:"unitCostMicro"`
		CanonicalUnit string       `json:"canonicalUnit"`
	}
	type recipeRef struct {
		ID         string       `json:"id"`
		Name       string       `json:"name"`
		Kind       costing.Kind `json:"kind"`
		State      string       `json:"state"`
		TotalMicro *int64       `json:"totalMicro"`
		OutputQty  string       `json:"outputQty"`
		OutputUnit string       `json:"outputUnit"`
	}
	out := struct {
		Ingredients []ingredientRef `json:"ingredients"`
		Recipes     []recipeRef     `json:"recipes"`
	}{[]ingredientRef{}, []recipeRef{}}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		ings, _, err := costing.List(r.Context(), tx, costing.Filter{Status: "active", Limit: costing.MaxPage})
		if err != nil {
			return err
		}
		// every page: a sheet can use any supply
		for off := 0; ; off += costing.MaxPage {
			if off > 0 {
				if ings, _, err = costing.List(r.Context(), tx, costing.Filter{Status: "active", Limit: costing.MaxPage, Offset: off}); err != nil {
					return err
				}
			}
			for _, i := range ings {
				out.Ingredients = append(out.Ingredients, ingredientRef{i.ID, i.Name, i.Kind, i.UnitCostMicro, i.ConsumptionUnit})
			}
			if len(ings) < costing.MaxPage {
				break
			}
		}
		rec, _, err := costing.ListSheets(r.Context(), tx, costing.SheetFilter{Kind: costing.Recipe, Status: "active", Limit: costing.MaxPage})
		if err != nil {
			return err
		}
		for _, sh := range rec {
			out.Recipes = append(out.Recipes, recipeRef{sh.ID, sh.Name, sh.OutputKind, sh.Result.State, sh.Result.TotalMicro, sh.OutputQty, sh.OutputUnit})
		}
		return nil
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
