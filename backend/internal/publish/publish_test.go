package publish_test

import (
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"testing"
)

// Stand-ins of docker and curl: nothing is built, started or reached. The copy of the database says what the
// database holds at that moment, and curl answers as ready only when the publication is said to go well.
const docker = `#!/bin/sh
case "$*" in
*"volume inspect"*) exit 1 ;;
*"config --images"*) echo programa ;;
*pg_dump*) cat "$FAKE/database" ;;
*pg_restore*) cat >/dev/null ;;
esac
`

const curl = `#!/bin/sh
[ -f "$FAKE/ready" ]
`

// Only one copy is kept, but a publication that did not end well leaves the database in an unknown state: the copy
// made before it is the only good one and the next publication must not remove it.
func TestTheCopyFromBeforeAFailedPublicationIsKept(t *testing.T) {
	repo, err := filepath.Abs("../../..")
	if err != nil {
		t.Fatal(err)
	}
	instance, fake := t.TempDir(), t.TempDir()
	write := func(path, content string, mode os.FileMode) {
		if err := os.WriteFile(path, []byte(content), mode); err != nil {
			t.Fatal(err)
		}
	}
	write(filepath.Join(instance, "instance.env"), "MC_DB=teste\n", 0o600)
	write(filepath.Join(fake, "docker"), docker, 0o700)
	write(filepath.Join(fake, "curl"), curl, 0o700)
	// The waiting for the program to be ready does not need to wait here.
	write(filepath.Join(fake, "sleep"), "#!/bin/sh\n", 0o700)
	backup := filepath.Join(instance, "backup")

	// publish runs the script with the database holding `data`, and says what the copies left hold.
	n := 0
	publish := func(data string, ready bool) []string {
		t.Helper()
		write(filepath.Join(fake, "database"), data, 0o600)
		_ = os.Remove(filepath.Join(fake, "ready"))
		if ready {
			write(filepath.Join(fake, "ready"), "", 0o600)
		}
		// The names of the copies go by the second: each publication is given its own.
		n++
		write(filepath.Join(fake, "date"), "#!/bin/sh\necho 20270101-00000"+string(rune('0'+n))+"\n", 0o700)
		cmd := exec.Command("sh", filepath.Join(repo, "infra/publicar.sh"), instance)
		cmd.Env = append(os.Environ(), "PATH="+fake+":"+os.Getenv("PATH"), "FAKE="+fake)
		if out, err := cmd.CombinedOutput(); (err == nil) != ready {
			t.Fatalf("publish: %v\n%s", err, out)
		}
		files, err := filepath.Glob(filepath.Join(backup, "*.dump"))
		if err != nil {
			t.Fatal(err)
		}
		var held []string
		for _, f := range files {
			b, err := os.ReadFile(f)
			if err != nil {
				t.Fatal(err)
			}
			held = append(held, string(b))
		}
		return held
	}
	want := func(when string, got []string, expected ...string) {
		t.Helper()
		if !slices.Equal(got, expected) {
			t.Errorf("%s: copies hold %q, want %q", when, got, expected)
		}
	}
	want("first", publish("a", true), "a")
	want("the next keeps only its own", publish("b", true), "b")
	want("a failed one removes nothing", publish("good", false), "b", "good")
	want("failed again", publish("broken", false), "b", "good", "broken")
	want("after failures, the copy from before them stays", publish("later", true), "good", "later")
	want("and goes with the next good one", publish("fine", true), "fine")
}
