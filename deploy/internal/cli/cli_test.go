package cli

import (
	"bytes"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"

	"deployd/internal/config"
)

func setupTestRepo(t *testing.T) string {
	t.Helper()
	root := t.TempDir()
	bareDir := filepath.Join(root, "origin.git")
	checkoutDir := filepath.Join(root, "checkout")

	run := func(dir string, args ...string) {
		cmd := exec.Command("git", args...)
		cmd.Dir = dir
		cmd.Env = append(os.Environ(),
			"GIT_AUTHOR_NAME=Tester",
			"GIT_AUTHOR_EMAIL=test@example.com",
			"GIT_COMMITTER_NAME=Tester",
			"GIT_COMMITTER_EMAIL=test@example.com",
		)
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v failed: %v\n%s", args, err, string(out))
		}
	}

	run(root, "init", "--bare", "--initial-branch=main", bareDir)
	run(root, "clone", bareDir, checkoutDir)
	if err := os.WriteFile(filepath.Join(checkoutDir, "README.txt"), []byte("hello\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	run(checkoutDir, "add", "README.txt")
	run(checkoutDir, "commit", "-m", "init")
	run(checkoutDir, "push", "-u", "origin", "main")
	return checkoutDir
}

func TestRunInitAndCheckEndToEnd(t *testing.T) {
	t.Setenv("DEPLOY_WEBHOOK_SECRET", strings.Repeat("x", 32))
	checkoutDir := setupTestRepo(t)
	scriptPath := filepath.Join(t.TempDir(), "deploy.sh")
	if err := os.WriteFile(scriptPath, []byte("#!/usr/bin/env bash\necho ok\n"), 0o755); err != nil {
		t.Fatal(err)
	}

	envPath := filepath.Join(t.TempDir(), "nested", "myapp-prod.env")
	var stdout, stderr bytes.Buffer

	code := RunInit([]string{
		"-out", envPath,
		"-repo", "owner/myapp",
		"-branch", "main",
		"-dir", checkoutDir,
		"-script", scriptPath,
		"-env", "production",
		"-app", "My App",
		"-listen", "127.0.0.1:9091",
	}, nil, &stdout, &stderr, false)
	if code != 0 {
		t.Fatalf("RunInit failed (code=%d): stderr=%s", code, stderr.String())
	}

	info, err := os.Stat(envPath)
	if err != nil {
		t.Fatalf("env file not created: %v", err)
	}
	if perm := info.Mode().Perm(); perm != 0o600 {
		t.Fatalf("env file perm = %o, want 0600", perm)
	}

	stderr.Reset()
	if code := RunInit([]string{
		"-out", envPath,
		"-repo", "owner/myapp",
		"-dir", checkoutDir,
		"-script", scriptPath,
	}, nil, &stdout, &stderr, false); code == 0 {
		t.Fatal("expected RunInit to fail when file already exists without -force")
	}

	stdout.Reset()
	stderr.Reset()
	if code := RunCheck([]string{"-env-file", envPath}, &stdout, &stderr); code != 0 {
		t.Fatalf("RunCheck failed (code=%d):\nstdout:\n%s\nstderr:\n%s", code, stdout.String(), stderr.String())
	}
	if !strings.Contains(stdout.String(), "Semua pengecekan lulus") {
		t.Fatalf("unexpected check output:\n%s", stdout.String())
	}

	if err := os.WriteFile(filepath.Join(checkoutDir, "untracked.txt"), []byte("x"), 0o644); err != nil {
		t.Fatal(err)
	}
	stdout.Reset()
	stderr.Reset()
	if code := RunCheck([]string{"-env-file", envPath}, &stdout, &stderr); code == 0 {
		t.Fatalf("expected RunCheck to fail on dirty checkout:\n%s", stdout.String())
	}
	if !strings.Contains(stdout.String(), "[FAIL] git status") {
		t.Fatalf("expected git status failure in check output:\n%s", stdout.String())
	}
}

func TestRunInitInteractive(t *testing.T) {
	const webhook = "https://example.invalid/private"
	t.Setenv("DISCORD_WEBHOOK_URL", webhook)
	secret := strings.Repeat("a", 40)
	t.Setenv("DEPLOY_WEBHOOK_SECRET", secret)
	envPath := filepath.Join(t.TempDir(), "interactive.env")
	input := strings.Join([]string{
		envPath,
		"owner/demo",
		"staging",
		"staging",
		"/srv/demo-staging",
		"/srv/demo-staging/podman.sh",
		"Demo App",
		"127.0.0.1:9085",
		"",
	}, "\n") + "\n"

	var stdout, stderr bytes.Buffer
	code := RunInit(nil, strings.NewReader(input), &stdout, &stderr, true)
	if code != 0 {
		t.Fatalf("interactive RunInit failed (code=%d): stderr=%s", code, stderr.String())
	}

	parsed, err := config.ParseEnvFile(envPath)
	if err != nil {
		t.Fatal(err)
	}
	if parsed["DEPLOY_REPOSITORY"] != "owner/demo" || parsed["DEPLOY_BRANCH"] != "staging" || parsed["DEPLOY_LISTEN"] != "127.0.0.1:9085" {
		t.Fatalf("unexpected parsed interactive env: %+v", parsed)
	}
	if parsed["DISCORD_WEBHOOK_URL"] != webhook || strings.Contains(stdout.String(), webhook) {
		t.Fatal("expected Discord webhook in receiver file only")
	}
	if parsed["DEPLOY_WEBHOOK_SECRET"] != secret || strings.Contains(stdout.String(), secret) {
		t.Fatal("expected configured secret in receiver file only")
	}
}

func TestRunInitRejectsInvalidWebhookSecret(t *testing.T) {
	for _, secret := range []string{"", strings.Repeat("x", 31)} {
		t.Setenv("DEPLOY_WEBHOOK_SECRET", secret)
		path := filepath.Join(t.TempDir(), "receiver.env")
		var stdout, stderr bytes.Buffer
		code := RunInit([]string{"-out", path, "-repo", "owner/demo", "-branch", "main", "-dir", "/srv/demo", "-script", "/srv/demo/deploy.sh", "-env", "production"}, nil, &stdout, &stderr, false)
		if code == 0 || !strings.Contains(stderr.String(), "DEPLOY_WEBHOOK_SECRET") {
			t.Fatalf("expected secret validation error, got %s", stderr.String())
		}
		if _, err := os.Stat(path); !os.IsNotExist(err) {
			t.Fatal("invalid secret must not create a receiver file")
		}
	}
}
