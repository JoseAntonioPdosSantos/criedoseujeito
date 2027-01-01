// Package verify proves that a person holds a contact, and keeps their documents protected.
package verify

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"fmt"
	"math/big"

	"github.com/jackc/pgx/v5"
)

// Vault encrypts private values and makes the marks that find the same value again. Its keys come from the
// system's key, each for one use.
type Vault struct {
	aead cipher.AEAD
	mac  []byte
}

// NewVault takes the 32 byte key, in hex, of the system.
func NewVault(hexKey string) (*Vault, error) {
	key, err := hex.DecodeString(hexKey)
	if err != nil || len(key) != 32 {
		return nil, errors.New("verify: the key must be 64 hexadecimal characters")
	}
	derive := func(use string) []byte {
		h := hmac.New(sha256.New, key)
		h.Write([]byte("criedoseujeito/" + use))
		return h.Sum(nil)
	}
	block, err := aes.NewCipher(derive("private-values"))
	if err != nil {
		return nil, err
	}
	aead, err := cipher.NewGCMWithRandomNonce(block)
	if err != nil {
		return nil, err
	}
	return &Vault{aead: aead, mac: derive("marks")}, nil
}

// Seal encrypts a value tied to its owner, so it cannot be moved to another.
func (v *Vault) Seal(value, owner string) []byte {
	return v.aead.Seal(nil, nil, []byte(value), []byte(owner))
}

// Open decrypts what Seal made.
func (v *Vault) Open(sealed []byte, owner string) (string, error) {
	b, err := v.aead.Open(nil, nil, sealed, []byte(owner))
	return string(b), err
}

// Mark is a keyed hash: without the key it says nothing, even about a value of few possibilities like a CPF.
func (v *Vault) Mark(kind, value string) []byte {
	h := hmac.New(sha256.New, v.mac)
	h.Write([]byte(kind + "|" + value))
	return h.Sum(nil)
}

// Purposes of a challenge.
const (
	StaffPhone = "STAFF_PHONE"
	Review     = "REVIEW"
	Delivery   = "DELIVERY"
	NewNumber  = "NUMBER" // the number an account is moving to (decision 0060)
)

// Limits of a code.
const (
	CodeMinutes     = 10
	CodeAttempts    = 5
	CooldownSeconds = 60
)

var (
	// ErrTooSoon: a code went to this subject a moment ago.
	ErrTooSoon = errors.New("verify: a code was just sent")
	// ErrWrongCode: not the code, expired, tried too often or never asked.
	ErrWrongCode = errors.New("verify: wrong or expired code")
)

func (v *Vault) codeHash(purpose, subject, destination, code string) []byte {
	return v.Mark("code", purpose+"|"+subject+"|"+destination+"|"+code)
}

// Issue makes a code for one purpose, subject and destination, ending the one before.
func (v *Vault) Issue(ctx context.Context, tx pgx.Tx, purpose, subject, destination string) (string, error) {
	if _, err := tx.Exec(ctx, `DELETE FROM contact_challenge WHERE expires_at < now() - interval '1 day'`); err != nil {
		return "", err
	}
	n, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return "", err
	}
	code := fmt.Sprintf("%06d", n)
	tag, err := tx.Exec(ctx, `
		INSERT INTO contact_challenge AS c (purpose, subject, destination_mac, code_hash, expires_at)
		VALUES ($1, $2, $3, $4, now() + make_interval(mins => $5))
		ON CONFLICT (purpose, subject) DO UPDATE SET destination_mac = excluded.destination_mac,
		  code_hash = excluded.code_hash, attempts = 0, created_at = now(), expires_at = excluded.expires_at
		WHERE c.created_at <= now() - make_interval(secs => $6)`,
		purpose, subject, v.Mark("destination", destination), v.codeHash(purpose, subject, destination, code), CodeMinutes, CooldownSeconds)
	if err != nil {
		return "", err
	}
	if tag.RowsAffected() == 0 {
		return "", ErrTooSoon
	}
	return code, nil
}

// Check spends a right code. A wrong one is counted and reported as false with no error, so that the transaction
// that counts it is kept: return nil from the transaction and then answer ErrWrongCode.
func (v *Vault) Check(ctx context.Context, tx pgx.Tx, purpose, subject, destination, code string) (bool, error) {
	var stored []byte
	err := tx.QueryRow(ctx, `UPDATE contact_challenge SET attempts = attempts + 1
		WHERE purpose = $1 AND subject = $2 AND expires_at > now() AND attempts < $3 RETURNING code_hash`,
		purpose, subject, CodeAttempts).Scan(&stored)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	if subtle.ConstantTimeCompare(stored, v.codeHash(purpose, subject, destination, code)) != 1 {
		return false, nil
	}
	_, err = tx.Exec(ctx, `DELETE FROM contact_challenge WHERE purpose = $1 AND subject = $2`, purpose, subject)
	return true, err
}
