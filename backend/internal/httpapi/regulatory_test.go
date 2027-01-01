package httpapi_test

import (
	"context"
	"net/http"
	"testing"
)

// A change of guidance (decision 0069): proposed, measured, approved by another person, applied once and undone,
// without touching what a shop declared.
func TestRegulatoryChange(t *testing.T) {
	g := newGuideEnv(t)
	before := ""
	if err := g.admin.QueryRow(context.Background(), `SELECT coalesce(md5(string_agg(document::text, '' ORDER BY tenant_id, version)), '') FROM catalog`).Scan(&before); err != nil {
		t.Fatal(err)
	}
	proposal := map[string]any{"title": "[TESTE] Mudança sintética", "analysis": "Texto de teste.", "notice": "[TESTE] Revisem as declarações.", "allergens": []string{"amendoim"}}
	g.adm(g.technical, "POST", "/regulatory", proposal, 403)
	id := g.adm(g.author, "POST", "/regulatory", proposal, 200)["id"].(string)
	move := func(who string, action string, version, want int) {
		g.adm(map[string]*http.Cookie{"author": g.author, "technical": g.technical, "publisher": g.publisher}[who], "POST", "/regulatory/"+id+"/"+action, map[string]any{"version": version}, want)
	}
	move("technical", "approve", 1, 409) // not measured yet
	g.adm(g.author, "POST", "/regulatory/"+id+"/impact", nil, 200)
	move("author", "approve", 2, 403)
	move("publisher", "activate", 2, 409) // not approved
	move("technical", "approve", 1, 409)  // an old reading
	move("technical", "approve", 2, 204)
	move("publisher", "activate", 3, 204)
	move("publisher", "activate", 3, 409)
	move("publisher", "rollback", 4, 204)
	after := ""
	if err := g.admin.QueryRow(context.Background(), `SELECT coalesce(md5(string_agg(document::text, '' ORDER BY tenant_id, version)), '') FROM catalog`).Scan(&after); err != nil || after != before {
		t.Errorf("a shop's declarations changed: %v", err)
	}
}
