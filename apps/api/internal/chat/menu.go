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
	// PauseHours is how long the bot stays quiet once a person takes over.
	PauseHours int      `json:"pauseHours"`
	Footer     string   `json:"footer"`
	Messages   Messages `json:"messages"`
	Nodes      []Node   `json:"nodes"`
}

// Messages are the texts the system sends in the shop's name, outside the menu
// screens. Their starting wording is the platform's default (see package defaults).
type Messages struct {
	// OrderLinkNote follows the personal link.
	OrderLinkNote string `json:"orderLinkNote"`
	// NoInstagram answers the Instagram option when the shop shows no profile.
	NoInstagram string `json:"noInstagram"`
	// OrderCode is the verification code sent for ordering from the shop page;
	// {loja}, {codigo} and {minutos} are replaced.
	OrderCode string `json:"orderCode"`
}

// Fill gives the messages the shop has not set the default's wording.
func (m *Messages) Fill(d Messages) {
	if strings.TrimSpace(m.OrderLinkNote) == "" {
		m.OrderLinkNote = d.OrderLinkNote
	}
	if strings.TrimSpace(m.NoInstagram) == "" {
		m.NoInstagram = d.NoInstagram
	}
	if strings.TrimSpace(m.OrderCode) == "" {
		m.OrderCode = d.OrderCode
	}
}

// OrderCodeText writes the code message of a shop.
func (m Messages) OrderCodeText(shop, code string, minutes int) string {
	return strings.NewReplacer("{loja}", shop, "{codigo}", code, "{minutos}", strconv.Itoa(minutes)).Replace(m.OrderCode)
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
	if !slices.ContainsFunc(m.Triggers, func(t string) bool { return normalize(t) != "" }) {
		return errors.New("defina ao menos uma palavra-chave")
	}
	for _, text := range []string{m.Messages.OrderLinkNote, m.Messages.NoInstagram, m.Messages.OrderCode} {
		if tooLong(text, 500) {
			return errors.New("mensagem longa demais (até 500 letras)")
		}
	}
	if m.Messages.OrderCode != "" && !strings.Contains(m.Messages.OrderCode, "{codigo}") {
		return errors.New("a mensagem do código precisa ter {codigo}")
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
		if err == nil && strconv.Itoa(n) != word { // "+1" or "01" are not the digit
			err = strconv.ErrSyntax
		}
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

	// Anything else is not for the bot: only a trigger, written exactly, opens the menu.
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

// normalize is what "exactly" means for a message: the whole message, ignoring
// only capital letters and spaces at its ends. A word inside a longer text, or
// with other signs around it, is not a trigger.
func normalize(s string) string {
	return strings.ToLower(strings.TrimSpace(s))
}
