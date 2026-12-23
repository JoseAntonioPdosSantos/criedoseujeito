// Package mailer sends the e-mails of the platform: by SMTP in service, or into a folder in development and tests.
package mailer

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"mime"
	"net"
	"net/mail"
	"net/smtp"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

// Sender delivers a plain text message.
type Sender interface {
	Send(ctx context.Context, to, subject, text string) error
}

// FromEnv builds what the settings ask for: MC_SMTP_URL (smtp://user:password@host:587, or smtps:// for port 465)
// with MC_MAIL_FROM, or MC_MAIL_DIR, where each message becomes a file. With neither it returns nil: the system
// cannot send e-mail.
func FromEnv() (Sender, error) {
	if raw := os.Getenv("MC_SMTP_URL"); raw != "" {
		u, err := url.Parse(raw)
		if err != nil || u.Hostname() == "" || u.Scheme != "smtp" && u.Scheme != "smtps" {
			return nil, errors.New("MC_SMTP_URL: use smtp://user:password@host:port or smtps://") // never echoed: it has a password
		}
		from, err := mail.ParseAddress(os.Getenv("MC_MAIL_FROM"))
		if err != nil {
			return nil, errors.New("MC_MAIL_FROM: the address the messages come from is needed")
		}
		return &server{url: u, from: *from}, nil
	}
	if dir := os.Getenv("MC_MAIL_DIR"); dir != "" {
		return folder(dir), nil
	}
	return nil, nil
}

type folder string

var unsafeInName = regexp.MustCompile(`[^a-z0-9@._+-]`)

// Path is where the folder keeps the last message to an address.
func Path(dir, to string) string {
	return filepath.Join(dir, unsafeInName.ReplaceAllString(strings.ToLower(to), "_")+".txt")
}

func (f folder) Send(_ context.Context, to, subject, text string) error {
	if err := os.MkdirAll(string(f), 0o700); err != nil {
		return err
	}
	return os.WriteFile(Path(string(f), to), []byte(subject+"\n\n"+text), 0o600)
}

type server struct {
	url  *url.URL
	from mail.Address
}

// Send talks to the server over TLS only. A server on this machine may be spoken to in the clear.
func (s *server) Send(ctx context.Context, to, subject, text string) error {
	ctx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()
	host, port := s.url.Hostname(), s.url.Port()
	implicit := s.url.Scheme == "smtps"
	if port == "" {
		port = "587"
		if implicit {
			port = "465"
		}
	}
	conn, err := (&net.Dialer{}).DialContext(ctx, "tcp", net.JoinHostPort(host, port))
	if err != nil {
		return err
	}
	deadline, _ := ctx.Deadline()
	_ = conn.SetDeadline(deadline)
	config := &tls.Config{ServerName: host, MinVersion: tls.VersionTLS12}
	if implicit {
		conn = tls.Client(conn, config)
	}
	client, err := smtp.NewClient(conn, host)
	if err != nil {
		conn.Close()
		return err
	}
	defer client.Close()
	if !implicit {
		ok, _ := client.Extension("STARTTLS")
		switch ip := net.ParseIP(host); {
		case ok:
			if err := client.StartTLS(config); err != nil {
				return err
			}
		case host != "localhost" && (ip == nil || !ip.IsLoopback()):
			return errors.New("mailer: the server does not offer TLS")
		}
	}
	if user := s.url.User; user != nil {
		password, _ := user.Password()
		if err := client.Auth(smtp.PlainAuth("", user.Username(), password, host)); err != nil {
			return err
		}
	}
	if err := client.Mail(s.from.Address); err != nil {
		return err
	}
	if err := client.Rcpt(to); err != nil {
		return err
	}
	w, err := client.Data()
	if err != nil {
		return err
	}
	// The address was validated by the caller and the subject is one of ours: no header comes from outside.
	_, err = fmt.Fprintf(w, "From: %s\r\nTo: <%s>\r\nSubject: %s\r\nDate: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n%s\r\n",
		s.from.String(), to, mime.QEncoding.Encode("utf-8", subject), time.Now().UTC().Format(time.RFC1123Z),
		strings.ReplaceAll(text, "\n", "\r\n"))
	if err != nil {
		return err
	}
	if err := w.Close(); err != nil {
		return err
	}
	return client.Quit()
}
