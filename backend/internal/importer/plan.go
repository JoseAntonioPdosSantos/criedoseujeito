package importer

import (
	"fmt"
	"slices"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// What can happen to one product of a batch.
const (
	Create    = "create"    // a product the import never made and the shop does not have
	Update    = "update"    // one the import made and the shop did not touch since
	Unchanged = "unchanged" // already as the agent says
	Skip      = "skip"      // left alone: the shop edited or removed it
	Refuse    = "refuse"    // cannot be done; the reasons say why
)

// Why a product was skipped.
const (
	EditedByShop  = "edited_by_shop"
	RemovedByShop = "removed_by_shop"
)

// Photo outcomes.
const (
	PhotoNone    = "none"
	PhotoAttach  = "attach"  // the product had no photo
	PhotoReplace = "replace" // the photo was still the one the import put
	PhotoKeep    = "keep"    // the shop changed the photo: it stays
)

// Made is a product the import made before, as recorded.
type Made struct{ ProductID, ContentHash, PhotoHash, Source string }

// PhotoInfo is the photo a product has now (the draft one, else the published one).
type PhotoInfo struct {
	Has    bool
	Digest string
}

// Context is everything Plan needs to know, read by the caller. Plan itself touches nothing.
type Context struct {
	Doc         catalog.Document
	Made        map[string]Made      // by ref
	Photos      map[string]PhotoInfo // by product id
	Staged      map[string]string    // staged photo id -> digest of its content
	Templates   map[string]product.Template
	MaxProducts int // the plan's limit
	MaxPhotos   int
	PhotoCount  int // products that already have a photo
}

// Outcome is what happens to one product of the batch. Hash, PhotoDigest and Source are what to record for it.
type Outcome struct {
	Ref         string   `json:"ref"`
	ProductID   string   `json:"productId,omitempty"`
	Action      string   `json:"action"`
	Reasons     []string `json:"reasons,omitempty"`
	Notes       []string `json:"notes,omitempty"`
	PhotoAction string   `json:"photo"`
	PhotoID     string   `json:"-"`
	Hash        string   `json:"-"`
	PhotoDigest string   `json:"-"`
	Source      string   `json:"-"` // empty: keep what was recorded
}

// Result is the catalogue after the batch and what happened to each product, in the order they came.
type Result struct {
	Doc      catalog.Document
	Outcomes []Outcome
}

// Plan decides, for each product, what to do, and builds the draft that would result. The catalogue it returns is
// complete only if every accepted product left it valid; a product that would not is refused, with the reasons, and the
// others go on. It never removes anything and never touches what the shop edited.
func Plan(c Context, in []ProductIn) Result {
	doc := c.Doc
	doc.ProductTypes = slices.Clone(doc.ProductTypes)
	baseValid := func() bool { probe := doc; return probe.Valid() == nil }()
	have := len(doc.ProductTypes)
	photos := c.PhotoCount
	used := map[string]bool{}
	var out []Outcome

	for _, p := range in {
		o := Outcome{Ref: Slug(p.Ref), PhotoAction: PhotoNone}
		if o.Ref == "" {
			o.Ref = Slug(p.Name)
		}
		refuse := func(why ...string) { o.Action, o.Reasons = Refuse, append(o.Reasons, why...); out = append(out, o) }
		if o.Ref == "" {
			refuse("ref: informe o nome ou um identificador com letras ou números")
			continue
		}
		if used[o.Ref] {
			refuse("ref: repetido neste lote")
			continue
		}
		used[o.Ref] = true
		o.ProductID = o.Ref

		idx := slices.IndexFunc(doc.ProductTypes, func(t product.Type) bool { return t.ID == o.ProductID })
		made, wasMade := c.Made[o.Ref]
		switch {
		case wasMade && idx < 0:
			o.Action, o.Reasons = Skip, []string{RemovedByShop}
			out = append(out, o)
			continue
		case wasMade && made.ProductID != o.ProductID:
			refuse("ref: já foi usado por outro produto importado")
			continue
		case !wasMade && idx >= 0:
			refuse("ref: já existe um produto da loja com este identificador; escolha outro ref")
			continue
		case wasMade && Hash(doc.ProductTypes[idx]) != made.ContentHash:
			o.Action, o.Reasons = Skip, []string{EditedByShop}
			out = append(out, o)
			continue
		}

		position := have
		if idx >= 0 {
			position = doc.ProductTypes[idx].Position
		}
		t, notes, problems := Build(p, c.Templates, position)
		o.Notes, o.Source = notes, clean(p.Source)
		if len(p.Photos) > 0 {
			if _, ok := c.Staged[p.Photos[0]]; !ok {
				problems = append(problems, fmt.Sprintf("fotos: %q não foi enviada ou já venceu", p.Photos[0]))
			}
			if len(p.Photos) > 1 {
				o.Notes = append(o.Notes, "só a primeira foto é usada: um produto tem uma foto")
			}
		}
		if len(problems) > 0 {
			refuse(problems...)
			continue
		}
		if idx < 0 && c.MaxProducts > 0 && doc.ActiveProducts()+1 > c.MaxProducts && doc.ActiveProducts()+1 > c.Doc.ActiveProducts() {
			refuse(fmt.Sprintf("plano: permite até %d produtos ativos", c.MaxProducts))
			continue
		}
		// The product is judged inside the catalogue it will join: a broken one is refused alone.
		cand := doc
		cand.ProductTypes = slices.Clone(doc.ProductTypes)
		if idx >= 0 {
			cand.ProductTypes[idx] = t
		} else {
			cand.ProductTypes = append(cand.ProductTypes, t)
		}
		if baseValid {
			if err := cand.Valid(); err != nil {
				if v, ok := err.(*catalog.ValidationError); ok {
					refuse(v.Problems...)
				} else {
					refuse(err.Error())
				}
				continue
			}
		}
		// What is stored is the normalised form, so the hash the next import compares is the one it will read back.
		t = cand.ProductTypes[slices.IndexFunc(cand.ProductTypes, func(x product.Type) bool { return x.ID == o.ProductID })]
		o.Hash = Hash(t)
		switch {
		case idx < 0:
			o.Action = Create
			have++
		case Hash(doc.ProductTypes[idx]) == o.Hash:
			o.Action = Unchanged
		default:
			o.Action = Update
		}
		doc = cand

		if len(p.Photos) > 0 {
			digest := c.Staged[p.Photos[0]]
			cur := c.Photos[o.ProductID]
			switch {
			case cur.Has && digest == cur.Digest:
				o.PhotoAction, o.PhotoDigest = PhotoNone, digest
			case !cur.Has && c.MaxPhotos > 0 && photos >= c.MaxPhotos:
				o.Notes = append(o.Notes, fmt.Sprintf("foto não ligada: o plano permite até %d fotos de produtos", c.MaxPhotos))
			case !cur.Has:
				o.PhotoAction, o.PhotoID, o.PhotoDigest = PhotoAttach, p.Photos[0], digest
				photos++
			case wasMade && cur.Digest == made.PhotoHash:
				o.PhotoAction, o.PhotoID, o.PhotoDigest = PhotoReplace, p.Photos[0], digest
			default:
				o.PhotoAction, o.PhotoDigest = PhotoKeep, made.PhotoHash
				o.Notes = append(o.Notes, "a foto atual foi trocada pela loja e foi mantida")
			}
		} else if wasMade {
			o.PhotoDigest = made.PhotoHash
		}
		out = append(out, o)
	}
	return Result{Doc: doc, Outcomes: out}
}

// Summary counts the outcomes by action.
func Summary(out []Outcome) map[string]int {
	s := map[string]int{Create: 0, Update: 0, Unchanged: 0, Skip: 0, Refuse: 0}
	for _, o := range out {
		s[o.Action]++
	}
	return s
}
