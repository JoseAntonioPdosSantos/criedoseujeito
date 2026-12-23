package mailer

import (
	"bufio"
	"context"
	"net"
	"strings"
	"testing"
)

// fakeSMTP takes one message on this machine and gives back everything the client said.
func fakeSMTP(t *testing.T) (string, <-chan string) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { l.Close() })
	said := make(chan string, 1)
	go func() {
		c, err := l.Accept()
		if err != nil {
			return
		}
		defer c.Close()
		var all strings.Builder
		reply := func(s string) { _, _ = c.Write([]byte(s + "\r\n")) }
		reply("220 test")
		in, data := bufio.NewScanner(c), false
		for in.Scan() {
			line := in.Text()
			all.WriteString(line + "\n")
			switch {
			case data && line == ".":
				data = false
				reply("250 ok")
			case data:
			case line == "DATA":
				data = true
				reply("354 go")
			case line == "QUIT":
				reply("221 bye")
				said <- all.String()
				return
			default:
				reply("250 ok")
			}
		}
	}()
	return l.Addr().String(), said
}

func TestSendBySMTP(t *testing.T) {
	addr, said := fakeSMTP(t)
	t.Setenv("MC_SMTP_URL", "smtp://"+addr)
	t.Setenv("MC_MAIL_FROM", "Crie do Seu Jeito <envio@exemplo.test>")
	s, err := FromEnv()
	if err != nil {
		t.Fatal(err)
	}
	if err := s.Send(context.Background(), "ana@exemplo.test", "Código de ativação", "Seu código é 123456."); err != nil {
		t.Fatal(err)
	}
	got := <-said
	for _, want := range []string{"MAIL FROM:<envio@exemplo.test>", "RCPT TO:<ana@exemplo.test>", "To: <ana@exemplo.test>", "Subject: =?utf-8?q?", "Seu código é 123456."} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %q in:\n%s", want, got)
		}
	}
}

func TestSettings(t *testing.T) {
	t.Setenv("MC_SMTP_URL", "")
	t.Setenv("MC_MAIL_DIR", "")
	if s, err := FromEnv(); s != nil || err != nil {
		t.Fatalf("nothing set: %v %v", s, err)
	}
	t.Setenv("MC_SMTP_URL", "http://user:segredo@host")
	if _, err := FromEnv(); err == nil || strings.Contains(err.Error(), "segredo") {
		t.Fatalf("a wrong address must fail without showing the password: %v", err)
	}
}
