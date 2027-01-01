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
	// Public forms (reviews and reports): per address; codes per contact.
	byWrite   *identity.Limiter
	byContact *identity.Limiter
	// The codes the shop's WhatsApp sends to visitors: per address, per phone and per shop.
	byCodeIP    *identity.Limiter
	byCodePhone *identity.Limiter
	byCodeShop  *identity.Limiter
	// The codes shown to be sent to the platform: per address.
	byProofIP *identity.Limiter
}

// Register adds the routes of this area.
func Register(mux comum.Mux, base *comum.Server) {
	s := &server{
		Server:       base,
		byStore:      identity.NewLimiter(1200, 15*time.Minute),
		byStoreAsset: identity.NewLimiter(6000, 15*time.Minute),
		byWrite:      identity.NewLimiter(60, 15*time.Minute),
		byContact:    identity.NewDurable(base.Pool, "shop-contact", 5, time.Hour),
		byCodeIP:     identity.NewDurable(base.Pool, "shop-code-ip", 10, time.Hour),
		byCodePhone:  identity.NewDurable(base.Pool, "shop-code-phone", 3, time.Hour),
		byCodeShop:   identity.NewDurable(base.Pool, "shop-code-shop", 300, 24*time.Hour),
		byProofIP:    identity.NewDurable(base.Pool, "shop-proof-ip", 20, time.Hour),
	}
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/test-access", s.openTestLink)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/proof", s.storefrontProofNew)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/proof", s.storefrontProofState)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/proof/session", s.storefrontProofSession)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}", s.storefront)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/reputation", s.publicReputation)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/reviews/code", s.externalCode)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/reviews", s.externalReview)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/reviews/{id}/report", s.reportReview)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/complaints", s.complain)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/complaints/status", s.complaintStatus)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/branding/assets/{id}", s.storefrontAsset)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/products", s.storefrontProducts)
	mux.HandleFunc("GET /api/v1/public/shops/{slug}/products/{id}/photo", s.storefrontPhoto)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/code", s.storefrontCode)
	mux.HandleFunc("POST /api/v1/public/shops/{slug}/session", s.storefrontSession)
	s.registerDiscover(mux)
	s.registerQuote(mux)
	mux.HandleFunc("GET /encontre/sair/{token}", s.leave)
	mux.HandleFunc("POST /encontre/sair/{token}", s.leave)
}
