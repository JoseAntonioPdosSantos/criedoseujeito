package mcpbusiness

// The aggregated demand of a city for the owner's assistant (decision 0074): the same cells of the panel, nothing more.

import (
	"context"
	"errors"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/intelligence"
)

func intelligenceTools() []*Tool {
	demand := func(name, title, description string, kinds ...string) *Tool {
		return &Tool{Name: name, Title: title, Scope: "intelligence:read", Description: description, Included: intelligence.Included,
			Schema: object([]string{"cidade", "uf"}, map[string]*jsonschema.Schema{"cidade": text(80, "Cidade"), "uf": text(2, "Estado, duas letras"),
				"meses": integer(1, intelligence.MaxMonths, "Meses fechados; 6 por padrão"), "categoria": text(20, "Só uma categoria, como bolo ou doce")}),
			run: func(ctx context.Context, c *Call) (any, error) {
				if !feature.On(ctx, c.Tx, feature.Intelligence) {
					return nil, &Error{Code: CodeDisabled, Message: "Os relatórios de demanda estão desligados no momento.", Retryable: true}
				}
				if err := ownerOnly(c); err != nil {
					return nil, err
				}
				in, err := arguments[struct {
					City     string `json:"cidade"`
					UF       string `json:"uf"`
					Months   int    `json:"meses"`
					Category string `json:"categoria"`
				}](c)
				if err != nil {
					return nil, err
				}
				report, err := intelligence.Read(ctx, c.Tx, intelligence.Query{City: in.City, UF: in.UF, Months: in.Months}, c.Now)
				if errors.Is(err, intelligence.ErrCity) {
					return nil, gone("cidade", "Informe a cidade e o estado.")
				}
				if err != nil {
					return nil, err
				}
				cells := []intelligence.Cell{}
				for _, cell := range report.Cells {
					for _, k := range kinds {
						if cell.Kind == k && (in.Category == "" || cell.Category == in.Category) {
							cells = append(cells, cell)
						}
					}
				}
				report.Cells = cells
				c.Warn(intelligence.Method)
				if len(cells) == 0 {
					c.Warn("Amostra insuficiente: não conclua que não há procura.")
				}
				return report, nil
			}}
	}
	return []*Tool{
		demand("intelligence_demanda_regional", "Demanda da cidade", "Buscas, orçamentos informados e encomendas por categoria, em agregados de meses fechados.",
			intelligence.Search, intelligence.Budget, intelligence.Orders),
		demand("intelligence_buscas_sem_oferta", "Buscas sem oferta", "Categorias procuradas na cidade sem nenhuma opção encontrada.", intelligence.Gap),
		demand("intelligence_tendencias", "Tendências", "A série mês a mês das buscas e encomendas por categoria. Não é previsão.", intelligence.Search, intelligence.Orders),
	}
}
