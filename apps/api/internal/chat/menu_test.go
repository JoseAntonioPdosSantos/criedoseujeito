package chat

import (
	"strings"
	"testing"
	"time"
)

// testMenu is a menu for the tests: the real default lives in the database.
func testMenu() Menu {
	return Menu{
		Triggers:   []string{"menu", "oi", "olá", "ola", "pedido", "bom dia", "boa tarde", "boa noite"},
		PauseHours: 4,
		Footer:     "Digite *menu* a qualquer momento para ver as opções.",
		Messages:   Messages{OrderLinkNote: "Link só seu.", NoInstagram: "Sem perfil.", OrderCode: "Código {codigo} da {loja}, {minutos} min."},
		Nodes: []Node{{
			ID:   "inicio",
			Text: "Olá! Como podemos ajudar?",
			Options: []Option{
				{Label: "Montar meu bolo", Action: ActionOrderLink},
				{Label: "Como funcionam os preços", Action: ActionText, Text: "Depende do tamanho."},
				{Label: "Ver nosso Instagram", Action: ActionInstagram},
				{Label: "Falar com a confeiteira", Action: ActionHuman},
			},
		}},
	}
}

func TestConversation(t *testing.T) {
	m := testMenu()
	m.Nodes[0].Options = append(m.Nodes[0].Options, Option{Label: "Mais", Action: ActionSubmenu, Target: "mais"})
	m.Nodes = append(m.Nodes, Node{ID: "mais", Text: "Outras opções", Options: []Option{{Label: "Endereço", Action: ActionText, Text: "Rua X"}}})
	if err := m.Validate(); err != nil {
		t.Fatal(err)
	}

	now := time.Date(2027, 1, 10, 10, 0, 0, 0, time.UTC)
	var s State
	// each step: wait, message, and what the single reply must contain ("" = silence)
	for i, step := range []struct {
		wait   time.Duration
		in     string
		expect string
	}{
		{0, "quero um bolo para sábado", ""},        // first contact: not a trigger
		{0, "Oi, bom dia! Queria um orçamento", ""}, // a trigger inside a longer message is not one
		{0, "menu!", ""},                       // nor with other signs around it
		{0, "menu pedido", ""},                 // nor two triggers together
		{0, "  MENU ", "Digite o número"},      // exactly: capitals and spaces at the ends do not matter
		{time.Minute, "é para 20 pessoas", ""}, // ordinary talk
		{0, "+1", ""},                          // not the digit
		{0, "01", ""},
		{0, "9", "Opção inválida"},
		{0, "5", "Outras opções"},
		{0, "1", "Rua X"},
		{0, "0", "Como podemos ajudar"},
		{0, "4", "Já vamos te atender"}, // a person takes over
		{time.Hour, "oi", ""},
		{0, "1", ""},
		{0, "Menu", "Como podemos ajudar"}, // the explicit word brings it back
		{time.Hour, "1", ""},               // the menu is too old to answer
		{12 * time.Hour, "bom dia", "Como podemos ajudar"},
		{0, "1", "Monte seu bolo"},
		{0, "obrigada", ""},
	} {
		now = now.Add(step.wait)
		var replies []Reply
		replies, s = m.Handle(s, step.in, now)
		got := ""
		if len(replies) == 1 {
			got = replies[0].Text
		}
		if (step.expect == "") != (got == "") || !strings.Contains(got, step.expect) {
			t.Fatalf("step %d (%q): reply %q, want %q", i, step.in, got, step.expect)
		}
	}
}

func TestShopTypingPausesTheBot(t *testing.T) {
	m := testMenu()
	now := time.Now()
	s := m.Pause(State{}, now)
	if replies, _ := m.Handle(s, "oi", now.Add(time.Hour)); len(replies) != 0 {
		t.Errorf("replied during the pause: %v", replies)
	}
	if replies, _ := m.Handle(s, "oi", now.Add(5*time.Hour)); len(replies) != 1 {
		t.Error("still paused after the pause")
	}
}

func TestValidate(t *testing.T) {
	for name, change := range map[string]func(*Menu){
		"no nodes":         func(m *Menu) { m.Nodes = nil },
		"no way to start":  func(m *Menu) { m.Triggers = []string{" "} },
		"bad pause":        func(m *Menu) { m.PauseHours = 0 },
		"unknown action":   func(m *Menu) { m.Nodes[0].Options[0].Action = "exec" },
		"missing target":   func(m *Menu) { m.Nodes[0].Options[0] = Option{Label: "x", Action: ActionSubmenu, Target: "nada"} },
		"empty answer":     func(m *Menu) { m.Nodes[0].Options[0] = Option{Label: "x", Action: ActionText} },
		"repeated node":    func(m *Menu) { m.Nodes = append(m.Nodes, m.Nodes[0]) },
		"too many options": func(m *Menu) { m.Nodes[0].Options = make([]Option, 10) },
	} {
		m := testMenu()
		change(&m)
		if m.Validate() == nil {
			t.Errorf("%s accepted", name)
		}
	}
}
