package config

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestLoadFromEnvDefaultsAndOverrides(t *testing.T) {
	baseEnv := map[string]string{
		"DEPLOY_WEBHOOK_SECRET": strings.Repeat("s", 32),
		"DEPLOY_REPOSITORY":     "owner/repo",
		"DEPLOY_BRANCH":         "main",
		"DEPLOY_DIRECTORY":      "/srv/app",
		"DEPLOY_SCRIPT":         "/srv/app/deploy.sh",
		"DEPLOY_ENVIRONMENT":    "production",
	}
	getenv := func(m map[string]string) func(string) string {
		return func(k string) string { return m[k] }
	}

	c, err := LoadFromEnv(getenv(baseEnv))
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if c.Listen != "127.0.0.1:9080" {
		t.Fatalf("default listen = %q", c.Listen)
	}
	if c.AppName != "owner/repo" {
		t.Fatalf("default appName = %q", c.AppName)
	}
	if c.Timeout != 30*time.Minute || c.ShutdownGrace != 2*time.Minute || c.AlertCooldown != 2*time.Minute {
		t.Fatalf("unexpected default durations: timeout=%s grace=%s cooldown=%s", c.Timeout, c.ShutdownGrace, c.AlertCooldown)
	}
	if !c.NotifySuccess {
		t.Fatalf("expected NotifySuccess default true")
	}
	if !c.CancelInProgress {
		t.Fatalf("expected CancelInProgress default true")
	}
	if c.DiscordSuccessGIF != DefaultDiscordSuccessGIF || c.DiscordFailureGIF != DefaultDiscordFailureGIF {
		t.Fatalf("unexpected default GIFs: success=%q failure=%q", c.DiscordSuccessGIF, c.DiscordFailureGIF)
	}

	overrideEnv := make(map[string]string, len(baseEnv)+7)
	for k, v := range baseEnv {
		overrideEnv[k] = v
	}
	overrideEnv["DEPLOY_APP_NAME"] = "MyApp"
	overrideEnv["DEPLOY_TIMEOUT"] = "15m"
	overrideEnv["DEPLOY_SHUTDOWN_GRACE"] = "0s"
	overrideEnv["DEPLOY_ALERT_COOLDOWN"] = "45s"
	overrideEnv["DEPLOY_NOTIFY_SUCCESS"] = "false"
	overrideEnv["DEPLOY_CANCEL_IN_PROGRESS"] = "false"
	overrideEnv["DISCORD_SUCCESS_GIF"] = "https://example.com/custom-ok.gif"
	overrideEnv["DISCORD_FAILURE_GIF"] = "none"

	c, err = LoadFromEnv(getenv(overrideEnv))
	if err != nil {
		t.Fatalf("unexpected override error: %v", err)
	}
	if c.AppName != "MyApp" || c.Timeout != 15*time.Minute || c.ShutdownGrace != 0 || c.AlertCooldown != 45*time.Second || c.NotifySuccess || c.CancelInProgress {
		t.Fatalf("overrides not applied: %+v", c)
	}
	if c.DiscordSuccessGIF != "https://example.com/custom-ok.gif" || c.DiscordFailureGIF != "" {
		t.Fatalf("GIF overrides not applied: success=%q failure=%q", c.DiscordSuccessGIF, c.DiscordFailureGIF)
	}
}

func TestLoadFromEnvValidationErrors(t *testing.T) {
	valid := func() map[string]string {
		return map[string]string{
			"DEPLOY_WEBHOOK_SECRET": strings.Repeat("x", 32),
			"DEPLOY_REPOSITORY":     "owner/repo",
			"DEPLOY_BRANCH":         "main",
			"DEPLOY_DIRECTORY":      "/srv/app",
			"DEPLOY_SCRIPT":         "/srv/app/deploy.sh",
			"DEPLOY_ENVIRONMENT":    "production",
		}
	}

	cases := []struct {
		name   string
		mutate func(map[string]string)
	}{
		{"short secret", func(m map[string]string) { m["DEPLOY_WEBHOOK_SECRET"] = "too-short" }},
		{"missing repo", func(m map[string]string) { delete(m, "DEPLOY_REPOSITORY") }},
		{"branch dash", func(m map[string]string) { m["DEPLOY_BRANCH"] = "-bad" }},
		{"branch colon", func(m map[string]string) { m["DEPLOY_BRANCH"] = "a:b" }},
		{"relative dir", func(m map[string]string) { m["DEPLOY_DIRECTORY"] = "relative/dir" }},
		{"relative script", func(m map[string]string) { m["DEPLOY_SCRIPT"] = "deploy.sh" }},
		{"bad timeout", func(m map[string]string) { m["DEPLOY_TIMEOUT"] = "-5m" }},
		{"bad shutdown grace", func(m map[string]string) { m["DEPLOY_SHUTDOWN_GRACE"] = "-1s" }},
		{"bad alert cooldown", func(m map[string]string) { m["DEPLOY_ALERT_COOLDOWN"] = "0s" }},
		{"bad notify bool", func(m map[string]string) { m["DEPLOY_NOTIFY_SUCCESS"] = "maybe" }},
		{"bad cancel bool", func(m map[string]string) { m["DEPLOY_CANCEL_IN_PROGRESS"] = "nope" }},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			env := valid()
			tc.mutate(env)
			if _, err := LoadFromEnv(func(k string) string { return env[k] }); err == nil {
				t.Fatalf("expected error for %s", tc.name)
			}
		})
	}
}

func TestParseEnvFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "test.env")
	raw := `
# comment line
DEPLOY_APP_NAME="My App #1"
export DEPLOY_REPOSITORY='owner/repo'
DEPLOY_URL=https://example.com/a?x=1&y=2
`
	if err := os.WriteFile(path, []byte(raw), 0o600); err != nil {
		t.Fatal(err)
	}

	got, err := ParseEnvFile(path)
	if err != nil {
		t.Fatalf("ParseEnvFile failed: %v", err)
	}
	if got["DEPLOY_APP_NAME"] != "My App #1" {
		t.Fatalf("DEPLOY_APP_NAME = %q", got["DEPLOY_APP_NAME"])
	}
	if got["DEPLOY_REPOSITORY"] != "owner/repo" {
		t.Fatalf("DEPLOY_REPOSITORY = %q", got["DEPLOY_REPOSITORY"])
	}
	if got["DEPLOY_URL"] != "https://example.com/a?x=1&y=2" {
		t.Fatalf("DEPLOY_URL = %q", got["DEPLOY_URL"])
	}
}
