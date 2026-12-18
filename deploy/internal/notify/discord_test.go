package notify

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func TestDiscordFailureCooldownSuccessAndRateLimit(t *testing.T) {
	var calls atomic.Int32
	var lastEmbed atomic.Value
	var return429 atomic.Bool

	type capturedEmbed struct {
		Title  string `json:"title"`
		Fields []struct {
			Name  string `json:"name"`
			Value string `json:"value"`
		} `json:"fields"`
		Image *struct {
			URL string `json:"url"`
		} `json:"image"`
	}

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		if return429.Load() {
			w.Header().Set("Retry-After", "10")
			w.WriteHeader(http.StatusTooManyRequests)
			return
		}
		var payload struct {
			Embeds []capturedEmbed `json:"embeds"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil || len(payload.Embeds) != 1 {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		lastEmbed.Store(payload.Embeds[0])
		w.WriteHeader(http.StatusNoContent)
	}))
	defer srv.Close()

	now := time.Date(2026, 12, 4, 12, 0, 0, 0, time.UTC)
	n := NewDiscord(srv.URL, "https://example.com/ok.gif", "https://example.com/fail.gif", true, 2*time.Minute)
	n.now = func() time.Time { return now }

	alert := FailureAlert{
		AppName:     "MyApp",
		Repository:  "owner/repo",
		Directory:   "/srv/app",
		Environment: "production",
		Branch:      "main",
		Commit:      strings.Repeat("a", 40),
		Stage:       "migrasi database",
		Detail:      "ERROR: syntax error",
		ExitCode:    2,
		Duration:    12 * time.Second,
	}

	if !n.NotifyFailure(alert) {
		t.Fatal("expected first failure alert to send")
	}
	if calls.Load() != 1 {
		t.Fatalf("expected 1 call, got %d", calls.Load())
	}
	failEmbed := lastEmbed.Load().(capturedEmbed)
	if failEmbed.Image == nil || failEmbed.Image.URL != "https://example.com/fail.gif" {
		t.Fatalf("unexpected failure GIF: %+v", failEmbed.Image)
	}
	hasExitCode := false
	for _, f := range failEmbed.Fields {
		if f.Name == "Exit code" && f.Value == "`2`" {
			hasExitCode = true
		}
	}
	if !hasExitCode {
		t.Fatalf("expected Exit code field in failure embed, got %+v", failEmbed.Fields)
	}

	now = now.Add(30 * time.Second)
	if n.NotifyFailure(alert) {
		t.Fatal("expected duplicate failure alert within cooldown to be skipped")
	}
	if calls.Load() != 1 {
		t.Fatalf("expected still 1 call, got %d", calls.Load())
	}

	if !n.NotifySuccess(SuccessReport{
		AppName:     "MyApp",
		Repository:  "owner/repo",
		Environment: "production",
		Branch:      "main",
		Commit:      strings.Repeat("b", 40),
		Duration:    75 * time.Second,
	}) {
		t.Fatal("expected success alert to send")
	}
	okEmbed := lastEmbed.Load().(capturedEmbed)
	if !strings.Contains(okEmbed.Title, "berhasil") {
		t.Fatalf("unexpected success title: %q", okEmbed.Title)
	}
	if okEmbed.Image == nil || okEmbed.Image.URL != "https://example.com/ok.gif" {
		t.Fatalf("unexpected success GIF: %+v", okEmbed.Image)
	}

	if !n.NotifyFailure(alert) {
		t.Fatal("expected failure alert after success reset to send")
	}

	return429.Store(true)
	alert.Stage = "build image"
	if n.NotifyFailure(alert) {
		t.Fatal("expected 429 response to return false")
	}
	callsAfter429 := calls.Load()

	return429.Store(false)
	now = now.Add(5 * time.Second)
	if n.NotifyFailure(alert) {
		t.Fatal("expected alert during 429 pause to be skipped")
	}
	if calls.Load() != callsAfter429 {
		t.Fatalf("should not have made HTTP call during 429 pause")
	}

	now = now.Add(10 * time.Second)
	if !n.NotifyFailure(alert) {
		t.Fatal("expected alert after 429 pause to succeed")
	}
}

func TestDiscordRespectsNotifySuccessDisabled(t *testing.T) {
	var calls atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		w.WriteHeader(http.StatusNoContent)
	}))
	defer srv.Close()

	n := NewDiscord(srv.URL, "", "", false, time.Minute)
	if n.NotifySuccess(SuccessReport{AppName: "App", Repository: "o/r", Environment: "prod", Branch: "main", Commit: "1234", Duration: time.Second}) {
		t.Fatal("expected notifySuccess=false to skip sending")
	}
	if calls.Load() != 0 {
		t.Fatalf("expected 0 calls, got %d", calls.Load())
	}
}

func TestFormattingHelpers(t *testing.T) {
	if got := FormatDuration(500 * time.Millisecond); got != "<1s" {
		t.Fatalf("FormatDuration(<1s) = %q", got)
	}
	if got := FormatDuration(45 * time.Second); got != "45s" {
		t.Fatalf("FormatDuration(45s) = %q", got)
	}
	if got := FormatDuration(2*time.Minute + 5*time.Second); got != "2m 05s" {
		t.Fatalf("FormatDuration(2m5s) = %q", got)
	}
	if got := TruncateDetail("```boom```", 50); got != "'''boom'''" {
		t.Fatalf("TruncateDetail backtick escape = %q", got)
	}
	if got := ParseRetryAfter("999"); got != 5*time.Minute {
		t.Fatalf("ParseRetryAfter cap = %s", got)
	}
	if got := ParseRetryAfter("invalid"); got != 30*time.Second {
		t.Fatalf("ParseRetryAfter fallback = %s", got)
	}
}

func TestSanitizeHTTPErrorRedactsWebhookURL(t *testing.T) {
	secretURL := "https://discord.com/api/webhooks/123456/super-secret-token"
	got := sanitizeHTTPError(&url.Error{
		Op:  "Post",
		URL: secretURL,
		Err: context.DeadlineExceeded,
	})
	if strings.Contains(got, "super-secret-token") || strings.Contains(got, "webhooks") {
		t.Fatalf("sanitizeHTTPError leaked URL: %q", got)
	}
	if !strings.Contains(got, "context deadline exceeded") {
		t.Fatalf("sanitizeHTTPError lost root cause: %q", got)
	}
}

func TestDiscordRetriesTransientFailure(t *testing.T) {
	var calls atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if calls.Add(1) == 1 {
			w.WriteHeader(http.StatusBadGateway)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	defer srv.Close()

	n := NewDiscord(srv.URL, "", "", true, time.Minute)
	n.retryDelay = 0
	if !n.NotifySuccess(SuccessReport{AppName: "App", Repository: "o/r", Environment: "staging", Branch: "staging", Commit: "1234", Duration: time.Second}) {
		t.Fatal("expected retry to succeed on second attempt")
	}
	if calls.Load() != 2 {
		t.Fatalf("expected 2 attempts, got %d", calls.Load())
	}
}
