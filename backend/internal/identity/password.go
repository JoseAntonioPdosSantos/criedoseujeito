// Package identity authenticates shop staff: passwords, sessions and roles.
package identity

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strings"

	"golang.org/x/crypto/argon2"
)

// Argon2id with the OWASP minimum for interactive logins.
const (
	argonTime    = 2
	argonMemory  = 19 * 1024 // KiB
	argonThreads = 1
	argonKeyLen  = 32

	MinPasswordLen = 6
	MaxPasswordLen = 200
)

// hashSlots bounds how many hashes run at once, so a burst of logins cannot
// exhaust the memory.
var hashSlots = make(chan struct{}, 4)

func derive(password string, salt []byte, time, memory uint32, threads uint8, length uint32) []byte {
	hashSlots <- struct{}{}
	defer func() { <-hashSlots }()
	return argon2.IDKey([]byte(password), salt, time, memory, threads, length)
}

// A password is hashed together with the id of its owner (decision 0045): the same password gives unrelated hashes
// for two people, and a hash moved to another account does not open it. The id is data that never changes and that
// every account has; the salt is still random. Hashes from before say "argon2id" and are replaced at the next sign in.
const (
	boundScheme  = "argon2id-uid"
	legacyScheme = "argon2id"
)

func bind(userID, password string) string {
	m := hmac.New(sha256.New, []byte(strings.ToLower(userID)))
	m.Write([]byte(password))
	return string(m.Sum(nil))
}

// NewUserID is the id of an account about to be created: it must be known before its password is hashed.
func NewUserID() string {
	var b [16]byte
	rand.Read(b[:])
	b[6] = b[6]&0x0f | 0x40
	b[8] = b[8]&0x3f | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[:4], b[4:6], b[6:8], b[8:10], b[10:])
}

// HashPassword returns the hash to keep for userID, in the PHC string format, refusing a weak password.
func HashPassword(userID, password string) (string, error) {
	if err := CheckStrength(password); err != nil {
		return "", err
	}
	return hashBound(userID, password)
}

// hashBound does not judge the password: it also rewrites the hash of one chosen under the old rules.
func hashBound(userID, password string) (string, error) {
	if userID == "" {
		return "", errors.New("identity: a password hash needs its owner")
	}
	salt := make([]byte, 16)
	rand.Read(salt)
	key := derive(bind(userID, password), salt, argonTime, argonMemory, argonThreads, argonKeyLen)
	b64 := base64.RawStdEncoding.EncodeToString
	return fmt.Sprintf("$%s$v=%d$m=%d,t=%d,p=%d$%s$%s", boundScheme,
		argon2.Version, argonMemory, argonTime, argonThreads, b64(salt), b64(key)), nil
}

// Upgrade gives the hash that should replace encoded, for a password just verified against it; empty when it is current.
func Upgrade(encoded, userID, password string) (string, error) {
	if !strings.HasPrefix(encoded, "$"+legacyScheme+"$") {
		return "", nil
	}
	return hashBound(userID, password)
}

// Decoy is a hash nobody's password opens, to spend the same time when there is no account.
func Decoy() (string, error) { return hashBound(NewUserID(), rand.Text()) }

var errBadHash = errors.New("identity: unreadable password hash")

func verifyPassword(encoded, userID, password string) (bool, error) {
	parts := strings.Split(encoded, "$")
	if len(parts) != 6 || parts[1] != legacyScheme && parts[1] != boundScheme {
		return false, errBadHash
	}
	if parts[1] == boundScheme {
		password = bind(userID, password)
	}
	var memory, time uint32
	var threads uint8
	if _, err := fmt.Sscanf(parts[3], "m=%d,t=%d,p=%d", &memory, &time, &threads); err != nil || time == 0 || threads == 0 {
		return false, errBadHash
	}
	salt, err := base64.RawStdEncoding.DecodeString(parts[4])
	if err != nil {
		return false, errBadHash
	}
	want, err := base64.RawStdEncoding.DecodeString(parts[5])
	if err != nil || len(want) == 0 {
		return false, errBadHash
	}
	got := derive(password, salt, time, memory, threads, uint32(len(want)))
	return subtle.ConstantTimeCompare(got, want) == 1, nil
}

// CheckPassword tells whether password is that of userID, whose hash is encoded.
func CheckPassword(encoded, userID, password string) (bool, error) {
	if len(password) > MaxPasswordLen {
		return false, nil
	}
	return verifyPassword(encoded, userID, password)
}
