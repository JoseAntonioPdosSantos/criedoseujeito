package mcpserver

import (
	"encoding/json"
	"maps"
	"testing"
)

// The trail keeps what says which thing was asked about, never what somebody wrote.
func TestTrailKeepsNoFreeText(t *testing.T) {
	in := `{"data":"2030-01-02","aberta":false,"dias":7,"publico":"ALL","assunto":"Oi, Maria","mensagem":"Maria, seu bolo",
		"insumo":"farinha","cidade":"Recife","uf":"PE","cursor":"1.abc","chave":"segredo-1234","outro_novo":"texto",
		"pedido":"um texto bem maior do que qualquer protocolo ou identificador","lista":["a"]}`
	got := masked(json.RawMessage(in))
	want := map[string]any{"data": "2030-01-02", "aberta": false, "dias": float64(7), "publico": "ALL", "uf": "PE"}
	if !maps.Equal(got, want) {
		t.Errorf("trail: %v", got)
	}
}
