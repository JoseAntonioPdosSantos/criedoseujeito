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
	"hash"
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

// A password is hashed together with the id of its owner and a secret of the server, the pepper (decision 0046): the
// same password gives unrelated hashes for two people, a hash moved to another account does not open it, and the
// database alone is not enough to try passwords against it. The salt is still random. Hashes from before say
// "argon2id" or "argon2id-uid" and are replaced at the next sign in.
const (
	scheme       = "argon2id-pep"
	boundScheme  = "argon2id-uid"
	legacyScheme = "argon2id"

	// MinPepperLen is the shortest secret accepted; infra/gen-env.sh makes one of 64.
	MinPepperLen = 32
)

// pepper is set once, when a program starts, and only read afterwards.
var pepper []byte

// UsePepper gives the secret of the server. A program that handles passwords calls it before anything else.
func UsePepper(secret string) error {
	if len(secret) < MinPepperLen {
		return fmt.Errorf("identity: MC_PASSWORD_PEPPER needs at least %d characters", MinPepperLen)
	}
	pepper = []byte(secret)
	return nil
}

var errNoPepper = errors.New("identity: MC_PASSWORD_PEPPER was not given")

// bind is what goes into argon2id in place of the password, for each kind of hash.
func bind(kind, userID, password string) (string, error) {
	id := strings.ToLower(userID)
	var m hash.Hash
	switch kind {
	case legacyScheme:
		return password, nil
	case boundScheme:
		m = hmac.New(sha256.New, []byte(id))
	case scheme:
		if pepper == nil {
			return "", errNoPepper
		}
		m = hmac.New(sha256.New, pepper)
		m.Write([]byte(id))
		m.Write([]byte{0})
	default:
		return "", errBadHash
	}
	m.Write([]byte(password))
	return string(m.Sum(nil)), nil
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
	input, err := bind(scheme, userID, password)
	if err != nil {
		return "", err
	}
	salt := make([]byte, 16)
	rand.Read(salt)
	key := derive(input, salt, argonTime, argonMemory, argonThreads, argonKeyLen)
	b64 := base64.RawStdEncoding.EncodeToString
	return fmt.Sprintf("$%s$v=%d$m=%d,t=%d,p=%d$%s$%s", scheme,
		argon2.Version, argonMemory, argonTime, argonThreads, b64(salt), b64(key)), nil
}

// Upgrade gives the hash that should replace encoded, for a password just verified against it; empty when it is current.
func Upgrade(encoded, userID, password string) (string, error) {
	if strings.HasPrefix(encoded, "$"+scheme+"$") {
		return "", nil
	}
	return hashBound(userID, password)
}

// NeedsOwner tells whether encoded opens only for the id it was made with.
func NeedsOwner(encoded string) bool {
	return strings.HasPrefix(encoded, "$"+scheme+"$") || strings.HasPrefix(encoded, "$"+boundScheme+"$")
}

// Decoy is a hash nobody's password opens, to spend the same time when there is no account.
func Decoy() (string, error) { return hashBound(NewUserID(), rand.Text()) }

var errBadHash = errors.New("identity: unreadable password hash")

func verifyPassword(encoded, userID, password string) (bool, error) {
	parts := strings.Split(encoded, "$")
	if len(parts) != 6 {
		return false, errBadHash
	}
	password, err := bind(parts[1], userID, password)
	if err != nil {
		return false, err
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
