// Package loja is the API of the public shop, which anyone can read.
package loja

import (
	"time"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

type server struct {
	*comum.Server
	// byStore limits the data of the public shop, per address.
	byStore *identity.Limiter
	// byStoreAsset limits the pictures of the public shop, which come many at a time.
	byStoreAsset *identity.Limiter
	// The codes the shop's WhatsApp sends to visitors: per address, per phone and per shop.
	byCodeIP    *identity.Limiter
	byCodePhone *identity.Limiter
	byCodeShop  *identity.Limiter
}

// Register adds the routes of this area.
func Register(mux comum.Mux, base *comum.Server) {
	s := &server{
		Server:       base,
		byStore:      identity.NewLimiter(1200, 15*time.Minute),
		byStoreAsset: identity.NewLimiter(6000, 15*time.Minute),
		byCodeIP:     identity.NewLimiter(10, time.Hour),
		byCodePhone:  identity.NewLimiter(3, time.Hour),
		byCodeShop:   identity.NewLimiter(300, 24*time.Hour),
	}
	mux.HandleFunc("GET /api/v1/public/shops/{slug}", s.storefront)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/branding/assets/{id}", s.storefrontAsset)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/products", s.storefrontProducts)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/products/{id}/photo", s.storefrontPhoto)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/code", s.storefrontCode)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/session", s.storefrontSession)
}
