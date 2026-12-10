package photos

import (
	"errors"
	"os"
	"path/filepath"
	"regexp"
)

// Store keeps the pictures in a private folder: one folder per shop, one file
// per picture, named by a random id. Nothing here is served by path; the
// server reads a file only after checking the picture belongs to the order.
type Store struct{ dir string }

var safe = regexp.MustCompile(`^[0-9a-f-]{36}$`)

// NewStore creates the folder, readable by this program only.
func NewStore(dir string) (*Store, error) {
	if dir == "" {
		return nil, errors.New("photos: no folder given")
	}
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, err
	}
	return &Store{dir}, nil
}

func (s *Store) path(tenantID, id string) (string, error) {
	if !safe.MatchString(tenantID) || !safe.MatchString(id) {
		return "", errors.New("photos: invalid name")
	}
	return filepath.Join(s.dir, tenantID, id+".jpg"), nil
}

// Put writes the file whole or not at all.
func (s *Store) Put(tenantID, id string, data []byte) error {
	p, err := s.path(tenantID, id)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(p), 0o700); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(filepath.Dir(p), ".tmp-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return os.Rename(tmp.Name(), p)
}

func (s *Store) Get(tenantID, id string) ([]byte, error) {
	p, err := s.path(tenantID, id)
	if err != nil {
		return nil, err
	}
	return os.ReadFile(p)
}

// Remove ignores a file that is already gone.
func (s *Store) Remove(tenantID, id string) {
	if p, err := s.path(tenantID, id); err == nil {
		os.Remove(p)
	}
}
