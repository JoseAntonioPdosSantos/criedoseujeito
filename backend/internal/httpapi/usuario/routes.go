// Package usuario is the API of the customer's app: their link, account, menu, price and orders.
package usuario

import (
	"time"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

type server struct {
	*comum.Server
	// price previews of customers
	byPrice *identity.Limiter
	// submissions of customers
	byOrder *identity.Limiter
	// pictures sent by customers
	byPhoto *identity.Limiter
	// reviews and delivery codes, per address
	byFeedback *identity.Limiter
	// codes that confirm a change in an account
	byCode *identity.Limiter
	// tries at an @, per account and per address: it is the only way to learn whether one is free
	byHandle, byHandleIP *identity.Limiter
	// links to confirm an e-mail, per account and per address
	byConfirm, byConfirmIP *identity.Limiter
	// "Esqueci a senha", per e-mail and per address
	byForgot, byForgotIP *identity.Limiter
	// links from e-mails tried, per address
	byToken *identity.Limiter
	// suggestions of @, per account and per address
	bySuggest, bySuggestIP *identity.Limiter
	// invitations made and accepted, per account and per address
	byInvite, byRedeem, byRedeemIP *identity.Limiter
	// codes shown to be sent to the platform, per account and per address
	byProof, byProofIP *identity.Limiter
	// requests made while choosing for someone, per account and permission
	byChoosing *identity.Limiter
	// copies of one's own data
	byExport *identity.Limiter
}

// Register adds the routes of this area.
func Register(mux comum.Mux, base *comum.Server) {
	s := &server{
		Server:  base,
		byPrice: identity.NewLimiter(600, 15*time.Minute),
		byOrder: identity.NewLimiter(20, 15*time.Minute),
		byPhoto: identity.NewLimiter(12, 15*time.Minute),
		byCode:  identity.NewDurable(base.Pool, "account-code", 5, time.Hour),

		byHandle:   identity.NewDurable(base.Pool, "handle", 10, time.Hour),
		byHandleIP: identity.NewDurable(base.Pool, "handle-ip", 30, time.Hour),

		byFeedback: identity.NewLimiter(30, 15*time.Minute),

		byConfirm:   identity.NewDurable(base.Pool, "email-confirm", 5, time.Hour),
		byConfirmIP: identity.NewDurable(base.Pool, "email-confirm-ip", 20, time.Hour),
		byForgot:    identity.NewDurable(base.Pool, "forgot", 3, time.Hour),
		byForgotIP:  identity.NewDurable(base.Pool, "forgot-ip", 10, time.Hour),
		byToken:     identity.NewDurable(base.Pool, "email-token-ip", 30, 15*time.Minute),
		bySuggest:   identity.NewDurable(base.Pool, "suggest", 20, time.Hour),
		bySuggestIP: identity.NewDurable(base.Pool, "suggest-ip", 60, time.Hour),

		byInvite:   identity.NewDurable(base.Pool, "invite", 10, time.Hour),
		byRedeem:   identity.NewDurable(base.Pool, "redeem", 10, time.Hour),
		byRedeemIP: identity.NewDurable(base.Pool, "redeem-ip", 30, time.Hour),

		byProof:   identity.NewDurable(base.Pool, "account-proof", 10, time.Hour),
		byProofIP: identity.NewDurable(base.Pool, "account-proof-ip", 30, time.Hour),

		byChoosing: identity.NewDurable(base.Pool, "gift-choosing", 300, time.Hour),
		byExport:   identity.NewDurable(base.Pool, "export", 5, time.Hour),
	}
	s.giftRoutes(mux)
	s.personalRoutes(mux)
	s.growthRoutes(mux)
	s.quoteRoutes(mux)
	// The rights of the person over their own data, whatever is switched on.
	mux.HandleFunc("GET /api/v1/account/privacy", s.privacyShow)
	mux.HandleFunc("POST /api/v1/account/privacy/export", s.privacyExport)
	mux.HandleFunc("DELETE /api/v1/account/privacy/consents/{purpose}", s.privacyRevoke)
	mux.HandleFunc("GET /api/v1/public/orders/{protocol}/feedback", s.orderFeedback)
	mux.HandleFunc("POST /api/v1/public/orders/{protocol}/delivery/code", s.deliveryCode)
	mux.HandleFunc("POST /api/v1/public/orders/{protocol}/delivery", s.answerDelivery)
	mux.HandleFunc("POST /api/v1/public/orders/{protocol}/reviews", s.orderReview)
	mux.HandleFunc("POST /api/v1/public/orders/{protocol}/complaint", s.orderComplaint)
	mux.HandleFunc("POST /api/v1/public/photos", s.uploadPhoto)
	mux.HandleFunc("DELETE /api/v1/public/photos/{id}", s.deletePhoto)
	mux.HandleFunc("POST /api/v1/public/availability", s.availability)
	mux.HandleFunc("POST /api/v1/public/orders", s.submitOrder)
	mux.HandleFunc("GET /api/v1/public/ready", s.publicReady)
	mux.HandleFunc("POST /api/v1/public/ready/orders", s.reserveReady)
	mux.HandleFunc("GET /api/v1/public/orders", s.customerOrders)
	mux.HandleFunc("GET /api/v1/public/catalog", s.publicCatalog)
	mux.HandleFunc("POST /api/v1/public/price-preview", s.pricePreview)
	mux.HandleFunc("POST /api/v1/public/sessions", s.openLink)
	mux.HandleFunc("GET /api/v1/public/me", s.customerMe)
	// The customer's account (decision 0063): the e-mail and password the person registered. A session of a
	// shop's link or code only makes it while there is none.
	mux.HandleFunc("POST /api/v1/account/login", s.accountLogin)
	mux.HandleFunc("POST /api/v1/account/logout", s.accountLogout)
	mux.HandleFunc("GET /api/v1/account/me", s.accountMe)
	mux.HandleFunc("PUT /api/v1/account/profile", s.accountProfile)
	mux.HandleFunc("PUT /api/v1/account/timezone", s.accountTimezone)
	mux.HandleFunc("PUT /api/v1/account/credentials", s.accountCredentials)
	mux.HandleFunc("POST /api/v1/account/code", s.accountCode)
	// The e-mail and the forgotten password (decision 0063).
	mux.HandleFunc("POST /api/v1/account/email/resend", s.accountEmailResend)
	mux.HandleFunc("POST /api/v1/account/email/confirm", s.accountEmailConfirm)
	mux.HandleFunc("POST /api/v1/account/password/forgot", s.accountForgot)
	mux.HandleFunc("POST /api/v1/account/password/check", s.accountResetCheck)
	mux.HandleFunc("POST /api/v1/account/password/reset", s.accountReset)
	mux.HandleFunc("GET /api/v1/account/handle/suggestions", s.accountSuggestions)
	mux.HandleFunc("POST /api/v1/account/photo", s.accountPhoto)
	mux.HandleFunc("GET /api/v1/account/photo", s.accountPhotoShow)
	mux.HandleFunc("DELETE /api/v1/account/photo", s.accountPhotoRemove)
	mux.HandleFunc("GET /api/v1/account/shops", s.accountShops)
	mux.HandleFunc("POST /api/v1/account/shops/{slug}/open", s.accountOpenShop)
	mux.HandleFunc("DELETE /api/v1/account", s.accountDelete)
	// The person's own space (decision 0057): the @, the orders of every shop and the open sessions.
	mux.HandleFunc("PUT /api/v1/account/handle", s.accountHandle)
	mux.HandleFunc("GET /api/v1/account/orders", s.accountOrders)
	mux.HandleFunc("GET /api/v1/account/orders/{shop}/{protocol}", s.accountOrder)
	// The proof of the phone by a message sent to the platform (decision 0060).
	mux.HandleFunc("POST /api/v1/account/proof", s.accountProofNew)
	mux.HandleFunc("GET /api/v1/account/proof", s.accountProofState)
	// "Trocar meu número" (decision 0060).
	mux.HandleFunc("GET /api/v1/account/number", s.accountNumber)
	mux.HandleFunc("POST /api/v1/account/number/code", s.accountNumberCode)
	mux.HandleFunc("POST /api/v1/account/number/verify", s.accountNumberVerify)
	mux.HandleFunc("POST /api/v1/account/number", s.accountNumberChange)
	mux.HandleFunc("GET /api/v1/account/sessions", s.accountSessions)
	mux.HandleFunc("DELETE /api/v1/account/sessions", s.accountEndSessions)
}
