package photos_test

import (
	"bytes"
	"image"
	"image/color"
	"image/jpeg"
	"image/png"
	"testing"

	"criedoseujeito/api/internal/photos"
)

func encodePNG(t *testing.T, w, h int, c color.Color) []byte {
	t.Helper()
	img := image.NewNRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			img.Set(x, y, c)
		}
	}
	var b bytes.Buffer
	if err := png.Encode(&b, img); err != nil {
		t.Fatal(err)
	}
	return b.Bytes()
}

func TestProcessShrinksAndWritesAJpeg(t *testing.T) {
	out, w, h, err := photos.Process(encodePNG(t, 3200, 1600, color.NRGBA{200, 30, 30, 255}))
	if err != nil {
		t.Fatal(err)
	}
	if w != 1600 || h != 800 {
		t.Errorf("size %dx%d", w, h)
	}
	img, format, err := image.Decode(bytes.NewReader(out))
	if err != nil || format != "jpeg" || img.Bounds().Dx() != 1600 {
		t.Fatalf("not a jpeg of that size: %v %s", err, format)
	}
	if r, _, _, _ := img.At(10, 10).RGBA(); r>>8 < 180 {
		t.Errorf("colour lost: %d", r>>8)
	}
}

func TestProcessKeepsSmallOnesAndFlattensTransparency(t *testing.T) {
	out, w, h, err := photos.Process(encodePNG(t, 40, 30, color.NRGBA{0, 0, 0, 0}))
	if err != nil || w != 40 || h != 30 {
		t.Fatalf("%v %dx%d", err, w, h)
	}
	img, _, _ := image.Decode(bytes.NewReader(out))
	if r, g, b, _ := img.At(5, 5).RGBA(); r>>8 < 240 || g>>8 < 240 || b>>8 < 240 {
		t.Error("transparent area is not white")
	}
}

// What is hidden in or after the picture does not reach the stored file.
func TestProcessDropsWhatIsHiddenInTheFile(t *testing.T) {
	var b bytes.Buffer
	if err := jpeg.Encode(&b, image.NewRGBA(image.Rect(0, 0, 20, 20)), nil); err != nil {
		t.Fatal(err)
	}
	data := append(b.Bytes(), []byte("GPS-LATITUDE-SEGREDO<script>alert(1)</script>")...)
	out, _, _, err := photos.Process(data)
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains(out, []byte("SEGREDO")) || bytes.Contains(out, []byte("<script>")) {
		t.Error("hidden content survived")
	}
}

func TestProcessRefusesWhatIsNotAPicture(t *testing.T) {
	huge := encodePNG(t, 1, 1, color.Black)
	// Claims 100000 x 100000 pixels in the header.
	copy(huge[16:], []byte{0x00, 0x01, 0x86, 0xa0, 0x00, 0x01, 0x86, 0xa0})
	for name, data := range map[string][]byte{
		"text":     []byte("isto não é uma foto"),
		"html":     []byte("<html><script>alert(1)</script></html>"),
		"gif":      []byte("GIF89a\x01\x00\x01\x00\x00\x00\x00;"),
		"empty":    {},
		"cut":      encodePNG(t, 50, 50, color.Black)[:60],
		"too wide": huge,
	} {
		if _, _, _, err := photos.Process(data); err != photos.ErrImage {
			t.Errorf("%s: %v", name, err)
		}
	}
}
