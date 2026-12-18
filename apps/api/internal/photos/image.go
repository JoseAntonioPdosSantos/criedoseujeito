// Package photos receives the reference pictures of customers. A picture sent
// by a stranger is never kept as it came: it is checked by what it contains,
// decoded, shrunk and written again, which drops its metadata (location,
// camera, thumbnails) and anything hidden in the file.
package photos

import (
	"bytes"
	"errors"
	"image"
	"image/color"
	"image/jpeg"
	"image/png"

	_ "golang.org/x/image/webp" // the decoder for WebP; the picture is still written again as JPEG or PNG
)

const (
	// MaxUpload is the largest file accepted from the browser.
	MaxUpload = 8 << 20
	// MaxEdge is the longest side of the stored picture.
	MaxEdge = 1600
	// maxPixels refuses pictures that would need too much memory to open.
	maxPixels = 40_000_000
	quality   = 85
)

// ErrImage means the file is not a usable JPEG, PNG or WebP picture.
var ErrImage = errors.New("photos: not a usable picture")

// Process returns the picture as a clean JPEG no larger than MaxEdge.
func Process(data []byte) (out []byte, width, height int, err error) {
	cfg, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || (format != "jpeg" && format != "png" && format != "webp") {
		return nil, 0, 0, ErrImage
	}
	if cfg.Width < 1 || cfg.Height < 1 || cfg.Width*cfg.Height > maxPixels {
		return nil, 0, 0, ErrImage
	}
	src, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, 0, 0, ErrImage
	}
	dst := shrink(src, MaxEdge)
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, dst, &jpeg.Options{Quality: quality}); err != nil {
		return nil, 0, 0, err
	}
	b := dst.Bounds()
	return buf.Bytes(), b.Dx(), b.Dy(), nil
}

// Mark cleans a logo or icon the same way and returns a PNG whose longest side
// is at most edge. Only the picture's content is kept; transparency becomes white.
func Mark(data []byte, edge int) (out []byte, width, height int, err error) {
	cfg, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || (format != "jpeg" && format != "png" && format != "webp") {
		return nil, 0, 0, ErrImage
	}
	if cfg.Width < 1 || cfg.Height < 1 || cfg.Width*cfg.Height > maxPixels || cfg.Width > 4096 || cfg.Height > 4096 {
		return nil, 0, 0, ErrImage
	}
	src, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, 0, 0, ErrImage
	}
	dst := shrink(src, edge)
	var buf bytes.Buffer
	if err := (&png.Encoder{CompressionLevel: png.BestCompression}).Encode(&buf, dst); err != nil {
		return nil, 0, 0, err
	}
	b := dst.Bounds()
	return buf.Bytes(), b.Dx(), b.Dy(), nil
}

// shrink averages the source over each destination pixel and lays it on
// white, so a transparent picture does not turn black.
func shrink(src image.Image, edge int) *image.RGBA {
	b := src.Bounds()
	w, h := b.Dx(), b.Dy()
	dw, dh := w, h
	if long := max(w, h); long > edge {
		dw, dh = max(1, w*edge/long), max(1, h*edge/long)
	}
	dst := image.NewRGBA(image.Rect(0, 0, dw, dh))
	for y := 0; y < dh; y++ {
		y0, y1 := y*h/dh, max((y+1)*h/dh, y*h/dh+1)
		for x := 0; x < dw; x++ {
			x0, x1 := x*w/dw, max((x+1)*w/dw, x*w/dw+1)
			var r, g, bl, n uint64
			for sy := y0; sy < y1; sy++ {
				for sx := x0; sx < x1; sx++ {
					cr, cg, cb, ca := src.At(b.Min.X+sx, b.Min.Y+sy).RGBA()
					// Premultiplied: what is missing of the opacity is white.
					r += uint64(cr + (0xffff - ca))
					g += uint64(cg + (0xffff - ca))
					bl += uint64(cb + (0xffff - ca))
					n++
				}
			}
			dst.SetRGBA(x, y, color.RGBA{uint8(r / n >> 8), uint8(g / n >> 8), uint8(bl / n >> 8), 0xff})
		}
	}
	return dst
}

// AvatarEdge is the side of a profile picture.
const AvatarEdge = 256

// Avatar returns the picture cropped to a square from its centre, shrunk to
// AvatarEdge and written again as a clean JPEG.
func Avatar(data []byte) ([]byte, error) {
	cfg, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || (format != "jpeg" && format != "png" && format != "webp") {
		return nil, ErrImage
	}
	if cfg.Width < 1 || cfg.Height < 1 || cfg.Width*cfg.Height > maxPixels {
		return nil, ErrImage
	}
	src, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, ErrImage
	}
	b := src.Bounds()
	side := min(b.Dx(), b.Dy())
	square := image.Rect(b.Min.X+(b.Dx()-side)/2, b.Min.Y+(b.Dy()-side)/2, 0, 0)
	square.Max = image.Pt(square.Min.X+side, square.Min.Y+side)
	if cropped, ok := src.(interface {
		SubImage(image.Rectangle) image.Image
	}); ok {
		src = cropped.SubImage(square)
	}
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, shrink(src, AvatarEdge), &jpeg.Options{Quality: quality}); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

// CardEdge is the longest side of the photo of a product.
const CardEdge = 1000

// Card returns the picture of a product shrunk to CardEdge and written again as
// a clean JPEG. It is not cropped: the page decides how to frame it.
func Card(data []byte) (out []byte, width, height int, err error) {
	cfg, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || (format != "jpeg" && format != "png" && format != "webp") {
		return nil, 0, 0, ErrImage
	}
	if cfg.Width < 1 || cfg.Height < 1 || cfg.Width*cfg.Height > maxPixels {
		return nil, 0, 0, ErrImage
	}
	src, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, 0, 0, ErrImage
	}
	dst := shrink(src, CardEdge)
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, dst, &jpeg.Options{Quality: quality}); err != nil {
		return nil, 0, 0, err
	}
	b := dst.Bounds()
	return buf.Bytes(), b.Dx(), b.Dy(), nil
}
