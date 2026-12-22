package photos

import (
	"bytes"
	"encoding/base64"
	"image/jpeg"
	"testing"
)

// A 1×1 lossless WebP.
const tinyWebP = "UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=="

func TestWebPIsAcceptedAndWrittenAgain(t *testing.T) {
	data, err := base64.StdEncoding.DecodeString(tinyWebP)
	if err != nil {
		t.Fatal(err)
	}
	out, w, h, err := Process(data)
	if err != nil || w != 1 || h != 1 {
		t.Fatalf("Process: %v %dx%d", err, w, h)
	}
	if _, err := jpeg.Decode(bytes.NewReader(out)); err != nil {
		t.Errorf("what is kept is not the JPEG the system wrote: %v", err)
	}
	if _, err := Avatar(data); err != nil {
		t.Errorf("Avatar: %v", err)
	}
	if png, _, _, err := Mark(data, 64); err != nil || !bytes.HasPrefix(png, []byte("\x89PNG")) {
		t.Errorf("Mark: %v", err)
	}
	if _, _, _, err := Process(append([]byte("RIFF"), data[4:20]...)); err == nil {
		t.Error("a broken WebP was accepted")
	}
}
