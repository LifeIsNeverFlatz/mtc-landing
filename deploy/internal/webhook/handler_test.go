package webhook

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"deployd/internal/config"
	"deployd/internal/queue"
)

func signBody(secret, body string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(body))
	return "sha256=" + hex.EncodeToString(mac.Sum(nil))
}

func TestWebhookHealthzPingAuthCoalesceAndReplay(t *testing.T) {
	q := queue.New()
	cache := NewDeliveryCache(10*time.Minute, 16)
	now := time.Date(2026, 12, 4, 12, 0, 0, 0, time.UTC)
	cache.now = func() time.Time { return now }

	secret := "secret-value-for-testing-purposes"
	cfg := config.Config{Secret: secret, AppName: "TestApp", Repository: "owner/repo", Branch: "main", Environment: "production"}
	h := NewHandler(cfg, q, cache)

	for _, method := range []string{http.MethodGet, http.MethodHead} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(method, "/healthz", nil))
		if w.Code != http.StatusOK {
			t.Fatalf("%s /healthz: got %d", method, w.Code)
		}
	}
	{
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/healthz", nil))
		if w.Code != http.StatusMethodNotAllowed {
			t.Fatalf("POST /healthz: got %d", w.Code)
		}
	}

	send := func(event, delivery, body, sig string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(http.MethodPost, "/webhook", strings.NewReader(body))
		r.Header.Set("X-GitHub-Event", event)
		if delivery != "" {
			r.Header.Set("X-GitHub-Delivery", delivery)
		}
		r.Header.Set("X-Hub-Signature-256", sig)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w
	}

	commitA := strings.Repeat("a", 40)
	commitB := strings.Repeat("b", 40)
	bodyA := `{"ref":"refs/heads/main","after":"` + commitA + `","repository":{"full_name":"owner/repo"}}`
	bodyB := `{"ref":"refs/heads/main","after":"` + commitB + `","repository":{"full_name":"owner/repo"}}`

	if w := send("push", "del-0", bodyA, "sha256=invalid"); w.Code != http.StatusUnauthorized {
		t.Fatalf("invalid signature: got %d", w.Code)
	}

	pingBody := `{"zen":"Keep it logically awesome."}`
	if w := send("ping", "del-ping", pingBody, signBody(secret, pingBody)); w.Code != http.StatusOK {
		t.Fatalf("ping event: got %d", w.Code)
	}

	deletedBody := `{"ref":"refs/heads/main","after":"` + strings.Repeat("0", 40) + `","deleted":true,"repository":{"full_name":"owner/repo"}}`
	if w := send("push", "del-del", deletedBody, signBody(secret, deletedBody)); w.Code != http.StatusNoContent {
		t.Fatalf("deleted branch: got %d", w.Code)
	}
	if w := send("issues", "del-issue", `{}`, signBody(secret, `{}`)); w.Code != http.StatusNoContent {
		t.Fatalf("non-push event: got %d", w.Code)
	}

	if w := send("push", "del-1", bodyA, signBody(secret, bodyA)); w.Code != http.StatusAccepted {
		t.Fatalf("push A: got %d", w.Code)
	}
	if w := send("push", "del-2", bodyB, signBody(secret, bodyB)); w.Code != http.StatusAccepted {
		t.Fatalf("push B coalesce: got %d", w.Code)
	}

	if w := send("push", "del-2", bodyB, signBody(secret, bodyB)); w.Code != http.StatusNoContent {
		t.Fatalf("duplicate delivery: got %d", w.Code)
	}

	cache.Forget("del-2")
	if w := send("push", "del-2", bodyB, signBody(secret, bodyB)); w.Code != http.StatusAccepted {
		t.Fatalf("redelivery after Forget: got %d", w.Code)
	}

	job, ok := q.Next(context.Background())
	if !ok {
		t.Fatal("expected queued job")
	}
	if job.Commit != commitB || job.DeliveryID != "del-2" {
		t.Fatalf("expected coalesced commit B (del-2), got %+v", job)
	}

	q.Close()
	if w := send("push", "del-3", bodyA, signBody(secret, bodyA)); w.Code != http.StatusServiceUnavailable {
		t.Fatalf("closed queue: got %d", w.Code)
	}
}
