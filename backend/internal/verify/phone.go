package verify

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// PhoneSender delivers a confirmation code to a phone, by a channel of the platform (never a shop's own number,
// which the shop could read).
type PhoneSender interface {
	SendCode(ctx context.Context, e164, code string) error
}

// PhoneSenderFromEnv chooses the channel: the official WhatsApp Cloud API (MC_WABA_PHONE_ID, MC_WABA_TOKEN and
// MC_WABA_TEMPLATE, an approved authentication template) or, for tests and development only, a folder
// (MC_SMS_DIR). With neither, nil: phones cannot be confirmed.
func PhoneSenderFromEnv() (PhoneSender, error) {
	id, token, template := os.Getenv("MC_WABA_PHONE_ID"), os.Getenv("MC_WABA_TOKEN"), os.Getenv("MC_WABA_TEMPLATE")
	dir := os.Getenv("MC_SMS_DIR")
	switch {
	case id != "" || token != "" || template != "":
		if id == "" || token == "" || template == "" {
			return nil, errors.New("verify: WhatsApp needs MC_WABA_PHONE_ID, MC_WABA_TOKEN and MC_WABA_TEMPLATE")
		}
		return &CloudAPI{Base: "https://graph.facebook.com/v21.0", PhoneID: id, Token: token, Template: template,
			Client: &http.Client{Timeout: 10 * time.Second}}, nil
	case dir != "":
		return folder(dir), nil
	}
	return nil, nil
}

// CloudAPI sends an authentication template by Meta's official API.
type CloudAPI struct {
	Base, PhoneID, Token, Template string
	Client                         *http.Client
}

func (c *CloudAPI) SendCode(ctx context.Context, e164, code string) error {
	text := []map[string]any{{"type": "text", "text": code}}
	body, err := json.Marshal(map[string]any{"messaging_product": "whatsapp", "to": strings.TrimPrefix(e164, "+"), "type": "template",
		"template": map[string]any{"name": c.Template, "language": map[string]string{"code": "pt_BR"}, "components": []map[string]any{
			{"type": "body", "parameters": text},
			{"type": "button", "sub_type": "url", "index": "0", "parameters": text}}}})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.Base+"/"+c.PhoneID+"/messages", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+c.Token)
	req.Header.Set("Content-Type", "application/json")
	res, err := c.Client.Do(req)
	if err != nil {
		return fmt.Errorf("verify: send the code: %w", err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("verify: WhatsApp answered %d", res.StatusCode)
	}
	return nil
}

type folder string

func (f folder) SendCode(_ context.Context, e164, code string) error {
	if err := os.MkdirAll(string(f), 0o700); err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(string(f), strings.TrimPrefix(e164, "+")+".txt"), []byte(code), 0o600)
}
