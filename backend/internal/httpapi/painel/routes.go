// Package painel is the API of the shop's own panel, its signup and the import by an external agent.
package painel

import (
	"time"

	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

type server struct {
	*comum.Server
	// photos of products sent by a shop
	byProductPhoto *identity.Limiter
	// The import keys (0037): calls and photos per key, and keys that fail, per address.
	byImport      *identity.Limiter
	byImportPhoto *identity.Limiter
	byImportFail  *identity.Limiter
	// Signups: per address, and all together.
	bySignup    *identity.Limiter
	bySignupAll *identity.Limiter
	byConfirm   *identity.Limiter

	byRecoverIP    *identity.Limiter
	byRecoverEmail *identity.Limiter
	byReset        *identity.Limiter
	byResetCheck   *identity.Limiter

	// Company consultations per address, confirmation codes per person and per number.
	byCompany *identity.Limiter
	byCode    *identity.Limiter
	byRefresh *identity.Limiter

	// Shops opened and invitations sent, per person.
	bySlug    *identity.Limiter
	byNewShop *identity.Limiter
	byInvite  *identity.Limiter

	byGuideFeedback *identity.Limiter
}

// Register adds the routes of this area.
func Register(mux comum.Mux, base *comum.Server) {
	s := &server{
		Server:         base,
		byProductPhoto: identity.NewLimiter(60, 15*time.Minute),
		byImport:       identity.NewLimiter(120, 15*time.Minute),
		byImportPhoto:  identity.NewLimiter(60, 15*time.Minute),
		byImportFail:   identity.NewLimiter(30, 15*time.Minute),
		bySignup:       identity.NewDurable(base.Pool, "signup-ip", signupsPerIP(), time.Hour),
		bySignupAll:    identity.NewDurable(base.Pool, "signup-all", 300, time.Hour),
		byConfirm:      identity.NewDurable(base.Pool, "signup-confirm", 10*signupsPerIP(), time.Hour),
		byRecoverIP:    identity.NewDurable(base.Pool, "recover-ip", 20, time.Hour),
		byRecoverEmail: identity.NewDurable(base.Pool, "recover-email", 3, 15*time.Minute),
		byReset:        identity.NewDurable(base.Pool, "reset", 20, 15*time.Minute),
		byResetCheck:   identity.NewDurable(base.Pool, "reset-check", 60, 15*time.Minute),
		byCompany:      identity.NewLimiter(20*signupsPerIP(), time.Hour),
		byCode:         identity.NewDurable(base.Pool, "shop-phone-code", 5, time.Hour),
		byRefresh:      identity.NewLimiter(5, time.Hour),
		byNewShop:      identity.NewLimiter(signupsPerIP(), time.Hour),
		bySlug:         identity.NewLimiter(600, time.Hour),
		byInvite:       identity.NewDurable(base.Pool, "team-invite", 30, time.Hour),

		byGuideFeedback: identity.NewLimiter(20, time.Hour),
	}
	owner, desk := identity.RoleOwner, identity.RoleAttendant
	mux.HandleFunc("POST /api/v1/shop/auth/login", s.login)
	mux.HandleFunc("POST /api/v1/shop/auth/recover", s.recoverPassword)
	mux.HandleFunc("POST /api/v1/shop/auth/reset", s.resetPassword)
	mux.HandleFunc("POST /api/v1/shop/auth/reset/check", s.checkReset)
	mux.Handle("POST /api/v1/shop/auth/logout", s.person(s.logout))
	// What is above a shop (decision 0043): the person's shops, companies, teams, invitations and networks.
	mux.Handle("GET /api/v1/shop/me/contexts", s.person(s.contexts))
	mux.Handle("PUT /api/v1/shop/me/context", s.staff(s.chooseShop))
	mux.Handle("GET /api/v1/shop/companies/{id}", s.person(s.companyDetail))
	mux.Handle("PUT /api/v1/shop/companies/{id}", s.person(s.renameCompany))
	mux.Handle("POST /api/v1/shop/companies/{id}/invitations", s.person(s.inviteToCompany))
	mux.Handle("DELETE /api/v1/shop/companies/{id}/members/{user}", s.person(s.removeFromCompany))
	mux.Handle("GET /api/v1/shop/stores/new", s.person(s.newShopOptions))
	mux.Handle("POST /api/v1/shop/stores", s.person(s.createShop))
	mux.Handle("POST /api/v1/shop/limit-requests", s.person(s.askForMore))
	mux.Handle("GET /api/v1/shop/overview", s.person(s.overview))
	mux.Handle("GET /api/v1/shop/team", s.shopOwner(s.team))
	mux.Handle("POST /api/v1/shop/team/invitations", s.shopOwner(s.inviteMember))
	mux.Handle("POST /api/v1/shop/team/transfer", s.shopOwner(s.transferShop))
	mux.Handle("PUT /api/v1/shop/team/{user}", s.shopOwner(s.memberRole))
	mux.Handle("DELETE /api/v1/shop/team/{user}", s.shopOwner(s.removeMember))
	mux.HandleFunc("POST /api/v1/shop/invitations/look", s.lookInvitation)
	mux.HandleFunc("POST /api/v1/shop/invitations/register", s.registerInvited)
	mux.Handle("POST /api/v1/shop/invitations/accept", s.person(s.acceptInvitation))
	mux.Handle("POST /api/v1/shop/invitations/decline", s.person(s.declineInvitation))
	mux.Handle("DELETE /api/v1/shop/invitations/{id}", s.person(s.withdrawInvitation))
	mux.Handle("GET /api/v1/shop/networks", s.person(s.networks))
	mux.Handle("POST /api/v1/shop/networks", s.person(s.requestNetwork))
	mux.Handle("POST /api/v1/shop/networks/{id}/invitations", s.person(s.inviteToNetwork))
	mux.Handle("POST /api/v1/shop/networks/{id}/units", s.person(s.addOwnUnit))
	mux.Handle("DELETE /api/v1/shop/networks/links/{id}", s.person(s.unlink))
	mux.Handle("GET /api/v1/shop/me", s.staff(s.me))
	mux.Handle("PUT /api/v1/shop/me/timezone", s.staff(s.staffTimezone))
	mux.Handle("GET /api/v1/shop/plan", s.staff(s.shopPlan))
	mux.Handle("GET /api/v1/shop/pilot-report", s.staff(s.pilotReport, owner))
	mux.Handle("GET /api/v1/shop/test-link", s.staff(s.getTestLink, owner))
	mux.Handle("POST /api/v1/shop/test-link", s.staff(s.createTestLink, owner))
	mux.Handle("DELETE /api/v1/shop/test-link", s.staff(s.deleteTestLink, owner))
	mux.Handle("GET /api/v1/shop/contract", s.staff(s.getContract, owner))
	mux.Handle("POST /api/v1/shop/contract/quote", s.staff(s.quoteContract, owner))
	mux.Handle("POST /api/v1/shop/contract/request", s.staff(s.requestContract, owner))
	mux.Handle("POST /api/v1/shop/contract/invoices/{id}/receipt", s.staff(s.sendReceipt, owner))
	mux.Handle("POST /api/v1/shop/contract/accept", s.staff(s.acceptContract, owner))
	mux.Handle("DELETE /api/v1/shop/contract/changes/{change}", s.staff(s.withdrawContract, owner))
	mux.HandleFunc("POST /api/v1/public/billing/sandbox", s.sandboxPayment)
	// The shop as a whole: frozen, off the air or deleted (decision 0047). Who serves the shop sees the state.
	mux.Handle("GET /api/v1/shop/lifecycle", s.staff(s.getLifecycle, owner, desk))
	mux.Handle("POST /api/v1/shop/lifecycle", s.staff(s.postLifecycle, identity.RoleOwner))
	mux.Handle("GET /api/v1/shop/identity", s.staff(s.getIdentity, identity.RoleOwner))
	mux.Handle("PUT /api/v1/shop/identity", s.staff(s.putIdentity, identity.RoleOwner))
	mux.Handle("GET /api/v1/shop/settings", s.staff(s.getSettings))
	mux.Handle("PUT /api/v1/shop/settings", s.staff(s.putSettings, identity.RoleOwner))
	mux.Handle("PUT /api/v1/shop/timezone", s.staff(s.putShopTimezone, identity.RoleOwner))
	mux.Handle("GET /api/v1/shop/company", s.staff(s.getCompany, identity.RoleOwner))
	mux.Handle("PUT /api/v1/shop/company", s.staff(s.putCompany, identity.RoleOwner))
	mux.Handle("GET /api/v1/shop/menu", s.staff(s.getMenu, owner, desk))
	mux.Handle("PUT /api/v1/shop/menu", s.staff(s.putMenu, owner))
	mux.Handle("GET /api/v1/shop/flows", s.staff(s.listFlows, owner, desk))
	mux.Handle("POST /api/v1/shop/flows", s.staff(s.createFlow, owner))
	mux.Handle("GET /api/v1/shop/flows/{id}", s.staff(s.getFlow, owner, desk))
	mux.Handle("PUT /api/v1/shop/flows/{id}", s.staff(s.putFlow, owner))
	mux.Handle("DELETE /api/v1/shop/flows/{id}", s.staff(s.deleteFlow, owner))
	mux.Handle("PUT /api/v1/shop/whatsapp/connections/{id}/flow", s.staff(s.assignFlow, owner))
	mux.Handle("GET /api/v1/shop/costs/ingredients", s.staff(s.included(supplies, s.listIngredients), owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients", s.staff(s.included(supplies, s.createIngredient), owner))
	mux.Handle("GET /api/v1/shop/costs/ingredients/{id}", s.staff(s.included(supplies, s.getIngredient), owner))
	mux.Handle("PUT /api/v1/shop/costs/ingredients/{id}", s.staff(s.included(supplies, s.updateIngredient), owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients/{id}/deactivate", s.staff(s.included(supplies, s.setIngredientActive(false)), owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients/{id}/reactivate", s.staff(s.included(supplies, s.setIngredientActive(true)), owner))
	mux.Handle("GET /api/v1/shop/costs/refs", s.staff(s.included(anyCost, s.costRefs), owner))
	mux.Handle("PUT /api/v1/shop/costs/consumption", s.staff(s.included(sheets, s.saveConsumption), owner))
	mux.Handle("GET /api/v1/shop/costs/products", s.staff(s.included(sheets, s.listDeclarations), owner))
	mux.Handle("PUT /api/v1/shop/costs/products", s.staff(s.included(sheets, s.saveDeclaration), owner))
	mux.Handle("GET /api/v1/shop/costs/orders/{id}/adjustments", s.staff(s.included(costControl, s.orderCostHistory), owner))
	mux.Handle("POST /api/v1/shop/costs/orders/{id}/adjustments", s.staff(s.included(costControl, s.adjustOrderCost), owner))
	mux.Handle("POST /api/v1/shop/costs/ingredients/{id}/impact", s.staff(s.included(supplies, s.ingredientImpact), owner))
	mux.Handle("POST /api/v1/shop/costs/import/preview", s.staff(s.included(supplies, s.importPreview), owner))
	mux.Handle("POST /api/v1/shop/costs/import", s.staff(s.included(supplies, s.importApply), owner))
	mux.Handle("GET /api/v1/shop/costs/reviews", s.staff(s.included(sheets, s.listReviews), owner))
	mux.Handle("POST /api/v1/shop/costs/reviews/done", s.staff(s.included(sheets, s.finishReview), owner))
	mux.Handle("GET /api/v1/shop/costs/fixed-plans", s.staff(s.included(costControl, s.listFixedPlans), owner))
	mux.Handle("POST /api/v1/shop/costs/fixed-plans", s.staff(s.included(costControl, s.saveFixedPlan), owner))
	mux.Handle("GET /api/v1/shop/costs/closings/carry", s.staff(s.included(costControl, s.carryClosing), owner))
	mux.Handle("GET /api/v1/shop/costs/closings/{id}/history", s.staff(s.included(costControl, s.closingHistory), owner))
	mux.Handle("GET /api/v1/shop/costs/export/{what}", s.staff(s.included(costControl, s.exportCosts), owner))
	mux.Handle("PUT /api/v1/shop/costs/reference", s.staff(s.included(costControl, s.saveReference), owner))
	mux.Handle("POST /api/v1/shop/costs/evaluate", s.staff(s.included(costControl, s.evaluate), owner))
	mux.Handle("GET /api/v1/shop/costs/policy", s.staff(s.included(costControl, s.getPolicy), owner))
	mux.Handle("PUT /api/v1/shop/costs/policy", s.staff(s.included(costControl, s.savePolicy), owner))
	mux.Handle("POST /api/v1/shop/costs/simulate", s.staff(s.included(simulation, s.simulate), owner))
	mux.Handle("GET /api/v1/shop/costs/overview", s.staff(s.included(costControl, s.costOverview), owner))
	mux.Handle("GET /api/v1/shop/costs/closings", s.staff(s.included(costControl, s.listClosings), owner))
	mux.Handle("POST /api/v1/shop/costs/closings", s.staff(s.included(costControl, s.saveClosing), owner))
	mux.Handle("POST /api/v1/shop/costs/closings/preview", s.staff(s.included(costControl, s.previewClosing), owner))
	mux.Handle("PUT /api/v1/shop/costs/closings/{id}", s.staff(s.included(costControl, s.saveClosing), owner))
	mux.Handle("GET /api/v1/shop/costs/targets", s.staff(s.included(simulation, s.targets), owner))
	mux.Handle("GET /api/v1/shop/costs/sheets", s.staff(s.included(sheets, s.listSheets), owner))
	mux.Handle("POST /api/v1/shop/costs/sheets", s.staff(s.included(sheets, s.createSheet), owner))
	mux.Handle("GET /api/v1/shop/costs/sheets/{id}", s.staff(s.included(sheets, s.getSheet), owner))
	mux.Handle("PUT /api/v1/shop/costs/sheets/{id}", s.staff(s.included(sheets, s.updateSheet), owner))
	mux.Handle("POST /api/v1/shop/costs/sheets/{id}/deactivate", s.staff(s.included(sheets, s.setSheetActive(false)), owner))
	mux.Handle("POST /api/v1/shop/costs/sheets/{id}/reactivate", s.staff(s.included(sheets, s.setSheetActive(true)), owner))
	mux.Handle("GET /api/v1/shop/whatsapp", s.staff(s.whatsappList, owner))
	mux.Handle("POST /api/v1/shop/whatsapp/connections", s.staff(s.whatsappPair, owner))
	mux.Handle("PATCH /api/v1/shop/whatsapp/connections/{id}", s.staff(s.whatsappRename, owner))
	mux.Handle("DELETE /api/v1/shop/whatsapp/connections/{id}", s.staff(s.whatsappLogout, owner))
	mux.Handle("GET /api/v1/shop/links", s.staff(s.listLinks, owner, desk))
	mux.Handle("POST /api/v1/shop/links", s.staff(s.createLink, owner, desk))
	mux.Handle("PUT /api/v1/shop/links/{id}/limit", s.staff(s.setLimit, owner))
	mux.Handle("POST /api/v1/shop/links/{id}/erase", s.staff(s.eraseCustomer, owner))
	mux.Handle("POST /api/v1/shop/links/{id}/revoke", s.staff(s.revokeLink, owner, desk))
	mux.Handle("GET /api/v1/shop/catalog", s.staff(s.getCatalog, owner, desk))
	mux.Handle("GET /api/v1/shop/catalog/presets-review", s.staff(s.presetsReview, owner, desk))
	mux.Handle("POST /api/v1/shop/catalog/preset-estimate", s.staff(s.presetEstimate, owner))
	mux.Handle("PUT /api/v1/shop/catalog", s.staff(s.putCatalog, owner))
	mux.Handle("POST /api/v1/shop/catalog/publish", s.staff(s.publishCatalog, owner))
	mux.Handle("GET /api/v1/shop/library", s.staff(s.shopLibrary, owner, desk))
	mux.Handle("GET /api/v1/shop/onboarding/suggestions", s.staff(s.suggestions, owner))
	mux.Handle("POST /api/v1/shop/library/{key}/add", s.staff(s.libraryAdd, owner))
	mux.Handle("GET /api/v1/shop/library/{key}/changes", s.staff(s.libraryChanges, owner, desk))
	mux.Handle("POST /api/v1/shop/library/{key}/apply", s.staff(s.libraryApply, owner))
	mux.Handle("GET /api/v1/shop/schedule", s.staff(s.getSchedule, owner, desk))
	mux.Handle("PUT /api/v1/shop/schedule", s.staff(s.putSchedule, owner))
	mux.Handle("POST /api/v1/shop/preview", s.staff(s.openPreview, owner))
	mux.Handle("GET /api/v1/shop/ready", s.staff(s.getReady, owner, desk))
	mux.Handle("PUT /api/v1/shop/ready/day", s.staff(s.putReadyDay, owner, desk))
	mux.Handle("POST /api/v1/shop/ready/stock", s.staff(s.moveReadyStock, owner, desk))
	mux.Handle("POST /api/v1/shop/ready/repeat", s.staff(s.repeatReady, owner, desk))
	mux.Handle("POST /api/v1/shop/ready/items", s.staff(s.saveReadyItem, owner))
	mux.Handle("PUT /api/v1/shop/ready/items/{id}", s.staff(s.saveReadyItem, owner))
	mux.Handle("GET /api/v1/shop/orders", s.staff(s.listOrders, owner, desk))
	mux.Handle("POST /api/v1/shop/orders/{id}/decision", s.staff(s.decideOrder, owner, desk))
	mux.Handle("POST /api/v1/shop/orders/{id}/gift-check", s.staff(s.checkGift, owner, desk))
	mux.Handle("GET /api/v1/shop/orders/{id}/photos/{photo}", s.staff(s.orderPhoto, owner, desk))
	mux.Handle("PUT /api/v1/shop/products/{id}/photo", s.staff(s.putProductPhoto, owner))
	mux.Handle("DELETE /api/v1/shop/products/{id}/photo", s.staff(s.deleteProductPhoto, owner))
	mux.Handle("GET /api/v1/shop/products/{id}/photo", s.staff(s.getProductPhoto, owner, desk))
	mux.Handle("GET /api/v1/shop/storefront-edit", s.staff(s.storefrontEdit, owner))
	mux.Handle("GET /api/v1/shop/theme", s.staff(s.getTheme, owner, desk))
	mux.Handle("GET /api/v1/shop/theme-templates", s.staff(s.shopThemes, owner))
	mux.Handle("GET /api/v1/shop/branding", s.staff(s.getBranding, owner, desk))
	mux.Handle("PUT /api/v1/shop/branding/draft", s.staff(s.putBrandingDraft, owner))
	mux.Handle("POST /api/v1/shop/branding/validate", s.staff(s.validateBranding, owner))
	mux.Handle("POST /api/v1/shop/branding/assets", s.staff(s.uploadBrandAsset, owner))
	mux.Handle("GET /api/v1/shop/branding/assets/{id}", s.staff(s.getBrandAsset, owner, desk))
	mux.Handle("POST /api/v1/shop/branding/publish", s.staff(s.publishBranding, owner))
	mux.Handle("POST /api/v1/shop/branding/restore", s.staff(s.restoreBranding, owner))
	mux.Handle("POST /api/v1/shop/branding/reset", s.staff(s.resetBranding, owner))
	mux.Handle("GET /api/v1/shop/onboarding", s.staff(s.onboarding, identity.RoleOwner))
	mux.Handle("POST /api/v1/shop/onboarding/review/skip", s.staff(s.skipReview, owner))
	// What customers say (decision 0042).
	mux.Handle("GET /api/v1/shop/reputation", s.staff(s.shopReputation, owner, desk))
	mux.Handle("GET /api/v1/shop/reputation/qr", s.staff(s.reviewQR, owner, desk))
	mux.Handle("PUT /api/v1/shop/reputation/{id}/reply", s.staff(s.replyReview, owner))
	mux.Handle("POST /api/v1/shop/reputation/{id}/report", s.staff(s.contestReview, owner))
	mux.Handle("GET /api/v1/shop/deliveries", s.staff(s.deliveries, owner, desk))
	mux.Handle("POST /api/v1/shop/orders/{id}/delivered", s.staff(s.declareDelivered, owner, desk))
	mux.HandleFunc("POST /api/v1/public/signup", s.signup)
	mux.HandleFunc("POST /api/v1/public/signup/confirm", s.signupConfirm)
	mux.HandleFunc("GET /api/v1/public/signup/options", s.signupOptions)
	mux.HandleFunc("GET /api/v1/public/signup/slug", s.signupSlug)
	mux.HandleFunc("POST /api/v1/public/signup/company", s.signupCompany)
	// Publication: who may appear to the public (decision 0042).
	mux.Handle("GET /api/v1/shop/publication", s.staff(s.publication, owner))
	mux.Handle("POST /api/v1/shop/publication/request", s.staff(s.publish, owner))
	mux.Handle("POST /api/v1/shop/publication/contest", s.staff(s.contest, owner))
	mux.Handle("PUT /api/v1/shop/publication/identity", s.staff(s.saveIdentity, owner))
	mux.Handle("PUT /api/v1/shop/publication/business", s.staff(s.saveBusiness, owner))
	mux.Handle("POST /api/v1/shop/publication/company/refresh", s.staff(s.refreshCompany, owner))
	mux.Handle("POST /api/v1/shop/publication/phone/code", s.staff(s.phoneCode, owner))
	mux.Handle("POST /api/v1/shop/publication/phone/confirm", s.staff(s.phoneConfirm, owner))
	// What an external agent does to set a shop up, with an import key (decision 0037).
	mux.Handle("GET /api/v1/import/capabilities", s.agent(s.importCapabilities))
	mux.Handle("PUT /api/v1/import/profile", s.agent(s.importProfile))
	mux.Handle("POST /api/v1/import/photos", s.agent(s.importPhoto))
	mux.Handle("POST /api/v1/import/brand/logo", s.agent(s.importLogo))
	mux.Handle("POST /api/v1/import/products/preview", s.agent(s.importProductsPreview))
	mux.Handle("PUT /api/v1/import/products", s.agent(s.importProductsCommit))
	mux.Handle("GET /api/v1/import/status", s.agent(s.importStatus))
	mux.Handle("POST /api/v1/import/theme/analyze", s.agent(s.importThemeAnalyze))
	mux.Handle("PUT /api/v1/import/theme", s.agent(s.importThemeApply))
	// The shop's guide (decision 0059): 404 while off. The production role has no screens.
	mux.Handle("GET /api/v1/shop/guide", s.guided(s.staff(s.guideOverview, owner, desk)))
	mux.Handle("GET /api/v1/shop/guide/topics", s.guided(s.staff(s.guideTopics, owner, desk)))
	mux.Handle("GET /api/v1/shop/guide/topics/{slug}", s.guided(s.staff(s.guideTopic, owner, desk)))
	mux.Handle("GET /api/v1/shop/guide/context", s.guided(s.staff(s.guideContext, owner, desk)))
	mux.Handle("PUT /api/v1/shop/guide/profile", s.guided(s.staff(s.putGuideProfile, owner)))
	mux.Handle("POST /api/v1/shop/guide/state", s.guided(s.staff(s.guideState, owner, desk)))
	mux.Handle("POST /api/v1/shop/guide/topics/{slug}/feedback", s.guided(s.staff(s.guideFeedback, owner, desk)))
	mux.HandleFunc("GET /api/v1/public/branding", s.publicBranding)
	mux.HandleFunc("GET /api/v1/public/branding/assets/{id}", s.publicBrandAsset)
	s.registerMCP(mux)
	s.registerDiscover(mux)
	s.registerProtect(mux)
	s.registerGrowth(mux)
	s.registerQuotes(mux)
	s.registerSupply(mux)
	s.registerMarket(mux)
	s.registerConnect(mux)
	mux.Handle("GET /api/v1/shop/sections", s.staff(s.sections))
}
