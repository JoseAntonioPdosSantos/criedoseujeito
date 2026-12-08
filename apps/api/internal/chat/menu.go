// Package chat runs the shop's WhatsApp menu.
package chat

import (
	"errors"
	"fmt"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"
)

// Menu is what a shop configures. The first node is the main one.
type Menu struct {
	// Triggers are the words that open the main menu.
	Triggers []string `json:"triggers"`
	// AnswerAnyMessage also greets, at most once in a while, someone who
	// writes anything else.
	AnswerAnyMessage bool `json:"answerAnyMessage"`
	// PauseHours is how long the bot stays quiet once a person takes over.
	PauseHours int    `json:"pauseHours"`
	Footer     string `json:"footer"`
	Nodes      []Node `json:"nodes"`
}

type Node struct {
	ID      string   `json:"id"`
	Text    string   `json:"text"`
	Options []Option `json:"options"`
}

type Option struct {
	Label  string `json:"label"`
	Action Action `json:"action"`
	// Text is the reply (required for "text", optional for the others).
	Text string `json:"text"`
	// Target is the node a "submenu" option opens.
	Target string `json:"target"`
}

type Action string

const (
	ActionText      Action = "text"
	ActionSubmenu   Action = "submenu"
	ActionOrderLink Action = "order_link"
	ActionInstagram Action = "instagram"
	ActionHuman     Action = "human"
)

// Template is the menu a shop starts with.
func Template() Menu {
	return Menu{
		Triggers:         []string{"menu", "oi", "olá", "ola", "pedido", "bom dia", "boa tarde", "boa noite"},
		AnswerAnyMessage: true,
		PauseHours:       4,
		Footer:           "Digite *menu* a qualquer momento para ver as opções.",
		Nodes: []Node{{
			ID:   "inicio",
			Text: "Olá! 🎂 Que bom ter você aqui. Como podemos ajudar?",
			Options: []Option{
				{Label: "Montar meu bolo", Action: ActionOrderLink},
				{Label: "Como funcionam os preços", Action: ActionText,
					Text: "O valor depende do tamanho, dos sabores e da decoração. Escolha *Montar meu bolo* para ver a estimativa."},
				{Label: "Ver nosso Instagram", Action: ActionInstagram},
				{Label: "Falar com a confeiteira", Action: ActionHuman},
			},
		}},
	}
}

var nodeID = regexp.MustCompile(`^[a-z0-9-]{1,30}$`)

// Validate rejects a menu the bot could not run.
func (m Menu) Validate() error {
	tooLong := func(s string, max int) bool { return utf8.RuneCountInString(s) > max || strings.ContainsRune(s, 0) }
	if len(m.Nodes) == 0 || len(m.Nodes) > 20 {
		return errors.New("o menu precisa de 1 a 20 telas")
	}
	if m.PauseHours < 1 || m.PauseHours > 72 {
		return errors.New("a pausa deve ficar entre 1 e 72 horas")
	}
	if len(m.Triggers) > 20 || slices.ContainsFunc(m.Triggers, func(t string) bool { return tooLong(t, 30) }) {
		return errors.New("use até 20 palavras-chave de até 30 letras")
	}
	if !m.AnswerAnyMessage && !slices.ContainsFunc(m.Triggers, func(t string) bool { return normalize(t) != "" }) {
		return errors.New("defina uma palavra-chave ou responda a qualquer mensagem")
	}
	if tooLong(m.Footer, 200) {
		return errors.New("rodapé longo demais")
	}
	ids := map[string]bool{}
	for _, n := range m.Nodes {
		if !nodeID.MatchString(n.ID) || ids[n.ID] {
			return fmt.Errorf("identificador de tela inválido ou repetido: %q (use letras minúsculas, números e hífen)", n.ID)
		}
		ids[n.ID] = true
	}
	for _, n := range m.Nodes {
		if strings.TrimSpace(n.Text) == "" || tooLong(n.Text, 1000) {
			return fmt.Errorf("a tela %q precisa de um texto de até 1000 letras", n.ID)
		}
		if len(n.Options) == 0 || len(n.Options) > 9 {
			return fmt.Errorf("a tela %q precisa de 1 a 9 opções", n.ID)
		}
		for _, o := range n.Options {
			if strings.TrimSpace(o.Label) == "" || tooLong(o.Label, 60) || tooLong(o.Text, 1000) {
				return fmt.Errorf("revise os textos das opções da tela %q", n.ID)
			}
			switch o.Action {
			case ActionOrderLink, ActionInstagram, ActionHuman:
			case ActionText:
				if strings.TrimSpace(o.Text) == "" {
					return fmt.Errorf("a opção %q precisa da resposta", o.Label)
				}
			case ActionSubmenu:
				if !ids[o.Target] {
					return fmt.Errorf("a opção %q aponta para uma tela que não existe", o.Label)
				}
			default:
				return fmt.Errorf("a opção %q tem uma ação desconhecida", o.Label)
			}
		}
	}
	return nil
}

const (
	// menuTTL is how long a number still answers the last menu shown.
	menuTTL = 30 * time.Minute
	// greetAgain keeps the bot from greeting in the middle of a conversation.
	greetAgain = 12 * time.Hour
)

// State is where one conversation stands.
type State struct {
	Node        string    `json:"node,omitempty"`
	MenuAt      time.Time `json:"menuAt,omitzero"`
	GreetedAt   time.Time `json:"greetedAt,omitzero"`
	PausedUntil time.Time `json:"pausedUntil,omitzero"`
}

// Reply is one message to send; the caller completes the link or the address.
type Reply struct {
	Text      string
	OrderLink bool
	Instagram bool
}

// Pause is what a manual answer from the shop does to a conversation.
func (m Menu) Pause(s State, now time.Time) State {
	s.Node = ""
	s.PausedUntil = now.Add(time.Duration(m.PauseHours) * time.Hour)
	return s
}

// Handle answers one message from a customer. It is pure: no replies means the
// bot stays quiet.
func (m Menu) Handle(s State, text string, now time.Time) ([]Reply, State) {
	word := normalize(text)
	// While a person is attending, only an explicit "menu" brings the bot back.
	if now.Before(s.PausedUntil) && word != "menu" {
		return nil, s
	}
	if word != "" && slices.ContainsFunc(m.Triggers, func(t string) bool { return normalize(t) == word }) {
		return m.show(s, m.Nodes[0], "", now)
	}

	if node, ok := m.node(s.Node); ok && now.Sub(s.MenuAt) < menuTTL {
		n, err := strconv.Atoi(word)
		switch {
		case err != nil:
			return nil, s // ordinary talk: leave it to the shop
		case n == 0 && node.ID != m.Nodes[0].ID:
			return m.show(s, m.Nodes[0], "", now)
		case n < 1 || n > len(node.Options):
			return m.show(s, node, "Opção inválida.\n\n", now)
		}
		return m.choose(s, node.Options[n-1], now)
	}

	if m.AnswerAnyMessage && now.Sub(s.GreetedAt) >= greetAgain {
		return m.show(s, m.Nodes[0], "", now)
	}
	return nil, s
}

func (m Menu) node(id string) (Node, bool) {
	for _, n := range m.Nodes {
		if n.ID == id {
			return n, true
		}
	}
	return Node{}, false
}

// Render is the text of a node as the customer receives it.
func (m Menu) Render(n Node) string {
	var b strings.Builder
	b.WriteString(strings.TrimSpace(n.Text) + "\n\nDigite o número da opção:")
	for i, o := range n.Options {
		fmt.Fprintf(&b, "\n*%d* - %s", i+1, o.Label)
	}
	if n.ID != m.Nodes[0].ID {
		b.WriteString("\n*0* - Voltar")
	}
	if f := strings.TrimSpace(m.Footer); f != "" {
		b.WriteString("\n\n" + f)
	}
	return b.String()
}

func (m Menu) show(s State, n Node, prefix string, now time.Time) ([]Reply, State) {
	s = State{Node: n.ID, MenuAt: now, GreetedAt: now}
	return []Reply{{Text: prefix + m.Render(n)}}, s
}

func (m Menu) choose(s State, o Option, now time.Time) ([]Reply, State) {
	text := strings.TrimSpace(o.Text)
	or := func(def string) string {
		if text == "" {
			return def
		}
		return text
	}
	switch o.Action {
	case ActionSubmenu:
		if n, ok := m.node(o.Target); ok {
			return m.show(s, n, "", now)
		}
		return m.show(s, m.Nodes[0], "", now)
	case ActionText:
		s.MenuAt = now // another option can still be picked
		return []Reply{{Text: text}}, s
	case ActionOrderLink:
		s.Node = ""
		return []Reply{{Text: or("Monte seu bolo por aqui:"), OrderLink: true}}, s
	case ActionInstagram:
		s.MenuAt = now
		return []Reply{{Text: or("Veja nossos bolos no Instagram:"), Instagram: true}}, s
	case ActionHuman:
		return []Reply{{Text: or("Certo! Já vamos te atender por aqui.")}}, m.Pause(s, now)
	}
	return nil, s
}

func normalize(s string) string {
	return strings.Trim(strings.ToLower(strings.TrimSpace(s)), " !?.,/")
}
