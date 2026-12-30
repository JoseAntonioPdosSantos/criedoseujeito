// Package admin is the API of the platform's administration.
package admin

import (
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/safety"
)

type server struct {
	*comum.Server
}

// Register adds the routes of this area.
func Register(mux comum.Mux, base *comum.Server) {
	s := &server{Server: base}
	mux.HandleFunc("POST /api/v1/admin/auth/login", s.adminLogin)
	mux.Handle("POST /api/v1/admin/auth/logout", s.admin(s.adminLogout))
	mux.Handle("GET /api/v1/admin/me", s.admin(s.adminMe))
	mux.Handle("PUT /api/v1/admin/me/timezone", s.admin(s.adminTimezone))
	mux.Handle("GET /api/v1/admin/shops", s.admin(s.adminShops))
	mux.Handle("POST /api/v1/admin/shops", s.admin(s.adminCreateShop))
	mux.Handle("POST /api/v1/admin/shops/{id}/status", s.admin(s.adminShopStatus))
	mux.Handle("GET /api/v1/admin/segments", s.admin(s.adminSegments))
	mux.Handle("POST /api/v1/admin/segments", s.admin(s.adminSaveSegment))
	mux.Handle("PUT /api/v1/admin/segments/{key}", s.admin(s.adminSaveSegment))
	mux.Handle("GET /api/v1/admin/templates", s.admin(s.adminTemplates))
	mux.Handle("POST /api/v1/admin/templates", s.admin(s.adminSaveTemplate))
	mux.Handle("GET /api/v1/admin/templates/{key}", s.admin(s.adminTemplate))
	mux.Handle("PUT /api/v1/admin/templates/{key}", s.admin(s.adminSaveTemplate))
	mux.Handle("GET /api/v1/admin/templates/{key}/versions/{version}", s.admin(s.adminTemplateVersion))
	mux.Handle("GET /api/v1/admin/shops/{id}/removal", s.admin(s.adminRemovalState))
	mux.Handle("POST /api/v1/admin/shops/{id}/removal", s.role(safety.Admin, s.adminRemoveShop))
	mux.Handle("DELETE /api/v1/admin/shops/{id}/removal", s.role(safety.Admin, s.adminCancelRemoval))
	mux.Handle("GET /api/v1/admin/shop-deletion-policy", s.admin(s.adminDeletionPolicy))
	mux.Handle("PUT /api/v1/admin/shop-deletion-policy", s.admin(s.adminSaveDeletionPolicy))
	mux.Handle("GET /api/v1/admin/defaults", s.admin(s.adminDefaults))
	mux.Handle("GET /api/v1/admin/defaults/{key}", s.admin(s.adminDefault))
	mux.Handle("PUT /api/v1/admin/defaults/{key}", s.admin(s.adminSaveDefault))
	mux.Handle("GET /api/v1/admin/plans", s.admin(s.adminPlans))
	mux.Handle("POST /api/v1/admin/plans", s.admin(s.adminCreatePlan))
	mux.Handle("PUT /api/v1/admin/plans/{code}", s.admin(s.adminEditPlan))
	mux.Handle("POST /api/v1/admin/plans/{code}/active", s.admin(s.adminPlanActive))
	mux.Handle("POST /api/v1/admin/plans/{code}/default", s.admin(s.adminPlanDefault))
	mux.Handle("GET /api/v1/admin/theme-templates", s.admin(s.adminThemes))
	mux.Handle("POST /api/v1/admin/theme-templates", s.admin(s.adminCreateTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/validate", s.admin(s.adminValidateTheme))
	mux.Handle("GET /api/v1/admin/theme-templates/{id}", s.admin(s.adminTheme))
	mux.Handle("PUT /api/v1/admin/theme-templates/{id}/draft", s.admin(s.adminSaveThemeDraft))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/publish", s.admin(s.adminPublishTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/duplicate", s.admin(s.adminDuplicateTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/archive", s.admin(s.adminArchiveTheme))
	mux.Handle("POST /api/v1/admin/theme-templates/{id}/restore", s.admin(s.adminRestoreTheme))
	mux.Handle("GET /api/v1/admin/theme-templates/{id}/revisions", s.admin(s.adminThemeRevisions))
	mux.Handle("GET /api/v1/admin/summary", s.admin(s.adminSummary))
	mux.Handle("GET /api/v1/admin/shops/{id}", s.admin(s.adminShopDetail))
	mux.Handle("POST /api/v1/admin/shops/{id}/import-key", s.admin(s.adminIssueImportKey))
	mux.Handle("GET /api/v1/admin/shops/{id}/import-key", s.admin(s.adminImportKey))
	mux.Handle("DELETE /api/v1/admin/shops/{id}/import-key", s.admin(s.adminRevokeImportKey))
	mux.Handle("POST /api/v1/admin/shops/{id}/payments", s.admin(s.adminPayment))
	mux.Handle("PUT /api/v1/admin/shops/{id}/subscription", s.admin(s.adminSubscription))
	// The trust and safety center (decision 0042).
	view, work, rule := safety.Viewer, safety.Analyst, safety.Admin
	mux.Handle("GET /api/v1/admin/trust/dashboard", s.role(view, s.trustDashboard))
	mux.Handle("GET /api/v1/admin/trust/shops", s.role(view, s.trustShops))
	mux.Handle("GET /api/v1/admin/trust/shops/{id}", s.role(view, s.trustShop))
	mux.Handle("GET /api/v1/admin/trust/cases", s.role(view, s.trustCases))
	mux.Handle("GET /api/v1/admin/trust/audit", s.role(view, s.trustAudit))
	mux.Handle("GET /api/v1/admin/trust/policy", s.role(view, s.trustPolicy))
	mux.Handle("POST /api/v1/admin/trust/simulate", s.role(view, s.simulateTrust))
	mux.Handle("PUT /api/v1/admin/trust/cases/{id}", s.role(work, s.trustCase))
	mux.Handle("POST /api/v1/admin/trust/shops/{id}/reassess", s.role(work, s.reassess))
	mux.Handle("POST /api/v1/admin/trust/shops/{id}/reviews/{review}", s.role(work, s.moderateReview))
	mux.Handle("POST /api/v1/admin/trust/shops/{id}/complaints/{complaint}", s.role(work, s.resolveComplaint))
	mux.Handle("POST /api/v1/admin/trust/shops/{id}/publication", s.role(rule, s.trustDecision))
	mux.Handle("PUT /api/v1/admin/trust/cnae", s.role(rule, s.saveOverride))
	// People, companies, limits and franchise networks (decision 0043), in the same center.
	mux.Handle("GET /api/v1/admin/trust/people", s.role(view, s.orgSearch))
	mux.Handle("GET /api/v1/admin/trust/people/{id}", s.role(view, s.orgPerson))
	mux.Handle("GET /api/v1/admin/trust/organization", s.role(view, s.orgPending))
	mux.Handle("PUT /api/v1/admin/trust/organization/limits", s.role(rule, s.orgSaveLimits))
	mux.Handle("PUT /api/v1/admin/trust/organization/discounts", s.role(rule, s.orgSaveDiscounts))
	mux.Handle("PUT /api/v1/admin/trust/people/{id}/limit", s.role(rule, s.orgGrant))
	mux.Handle("POST /api/v1/admin/trust/organization/requests/{id}/refuse", s.role(rule, s.orgRefuse))
	mux.Handle("POST /api/v1/admin/trust/organization/networks/{id}", s.role(rule, s.orgDecideNetwork))
	mux.Handle("POST /api/v1/admin/trust/shops/{id}/sessions/revoke", s.role(rule, s.revokeSessions))
}
