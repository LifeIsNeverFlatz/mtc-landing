package deploy

import (
	"bytes"
	"context"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"deployd/internal/config"
	"deployd/internal/queue"
)

func TestClearStaleLockRemovesOldLock(t *testing.T) {
	dir := t.TempDir()
	gitDir := filepath.Join(dir, ".git")
	if err := os.MkdirAll(gitDir, 0o755); err != nil {
		t.Fatal(err)
	}
	lock := filepath.Join(gitDir, "index.lock")
	if err := os.WriteFile(lock, nil, 0o644); err != nil {
		t.Fatal(err)
	}
	old := time.Now().Add(-10 * time.Minute)
	if err := os.Chtimes(lock, old, old); err != nil {
		t.Fatal(err)
	}

	ClearStaleLock(dir)

	if _, err := os.Stat(lock); !os.IsNotExist(err) {
		t.Fatalf("stale lock was not removed: %v", err)
	}
}

func TestClearStaleLockKeepsFreshLock(t *testing.T) {
	dir := t.TempDir()
	gitDir := filepath.Join(dir, ".git")
	if err := os.MkdirAll(gitDir, 0o755); err != nil {
		t.Fatal(err)
	}
	lock := filepath.Join(gitDir, "index.lock")
	if err := os.WriteFile(lock, nil, 0o644); err != nil {
		t.Fatal(err)
	}

	ClearStaleLock(dir)

	if _, err := os.Stat(lock); err != nil {
		t.Fatalf("fresh lock was removed: %v", err)
	}
}

func TestScriptOutputStepMarkerAndTail(t *testing.T) {
	var mirror bytes.Buffer
	out := NewScriptOutput(&mirror, 3)

	_, _ = out.Write([]byte("\x1b[32m::step::build image\x1b[0m\n"))
	_, _ = out.Write([]byte("line 1\nline 2\n::step::migrasi database\n\x1b[31mERROR: relation missing\x1b[0m\nline 4\nline 5"))

	if got := out.LastStep(); got != "migrasi database" {
		t.Fatalf("LastStep = %q", got)
	}
	if got := out.Tail(2); got != "line 4\nline 5" {
		t.Fatalf("Tail(2) = %q", got)
	}
	if got := out.Tail(10); got != "ERROR: relation missing\nline 4\nline 5" {
		t.Fatalf("Tail(10) = %q", got)
	}
}

func TestFormatLocalChanges(t *testing.T) {
	changes := FormatLocalChanges("/srv/app", " M a.go\n?? b.go\n?? c.go\n", 2)
	if !strings.Contains(changes, "(+1 file lainnya)") {
		t.Fatalf("unexpected FormatLocalChanges: %s", changes)
	}
}

func mustGit(t *testing.T, dir string, args ...string) string {
	t.Helper()
	cmd := exec.Command("git", args...)
	cmd.Dir = dir
	cmd.Env = append(os.Environ(),
		"GIT_AUTHOR_NAME=Tester",
		"GIT_AUTHOR_EMAIL=test@example.com",
		"GIT_COMMITTER_NAME=Tester",
		"GIT_COMMITTER_EMAIL=test@example.com",
	)
	out, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("git %v failed: %v\n%s", args, err, string(out))
	}
	return strings.TrimSpace(string(out))
}

func setupGitFixture(t *testing.T) (checkoutDir, newCommit string) {
	t.Helper()
	root := t.TempDir()
	bareDir := filepath.Join(root, "origin.git")
	upstreamDir := filepath.Join(root, "upstream")
	checkoutDir = filepath.Join(root, "checkout")

	mustGit(t, root, "init", "--bare", "--initial-branch=main", bareDir)
	mustGit(t, root, "clone", bareDir, upstreamDir)
	if err := os.WriteFile(filepath.Join(upstreamDir, "README.txt"), []byte("v1\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	mustGit(t, upstreamDir, "add", "README.txt")
	mustGit(t, upstreamDir, "commit", "-m", "initial")
	mustGit(t, upstreamDir, "push", "-u", "origin", "main")

	mustGit(t, root, "clone", "--branch", "main", bareDir, checkoutDir)

	if err := os.WriteFile(filepath.Join(upstreamDir, "README.txt"), []byte("v2\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	mustGit(t, upstreamDir, "add", "README.txt")
	mustGit(t, upstreamDir, "commit", "-m", "second")
	mustGit(t, upstreamDir, "push", "origin", "main")
	newCommit = mustGit(t, upstreamDir, "rev-parse", "HEAD")

	return checkoutDir, newCommit
}

func TestDeployEndToEndSuccessAndEnvScrubbing(t *testing.T) {
	t.Setenv("DEPLOY_WEBHOOK_SECRET", "super-secret-must-not-leak-to-script")
	t.Setenv("DISCORD_WEBHOOK_URL", "https://example.invalid/private")

	checkoutDir, newCommit := setupGitFixture(t)
	scriptPath := filepath.Join(t.TempDir(), "deploy.sh")
	recordPath := filepath.Join(t.TempDir(), "recorded.txt")

	script := `#!/usr/bin/env bash
set -euo pipefail
[[ -z "${DISCORD_WEBHOOK_URL:-}" ]] || exit 1
echo "::step::jalankan deploy"
printf 'arg=%s\nmanaged=%s\ncommit=%s\nbranch=%s\nrepo=%s\ndir=%s\nproject_root=%s\nsecret=%s\n' \
  "$1" "${DEPLOYD_MANAGED:-}" "${DEPLOY_COMMIT:-}" "${DEPLOY_BRANCH:-}" "${DEPLOY_REPOSITORY:-}" "${DEPLOY_DIRECTORY:-}" "${PROJECT_ROOT:-}" "${DEPLOY_WEBHOOK_SECRET:-}" \
  >"` + recordPath + `"
`
	if err := os.WriteFile(scriptPath, []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}

	cfg := config.Config{
		AppName:     "DemoApp",
		Repository:  "owner/demo",
		Branch:      "main",
		Directory:   checkoutDir,
		Script:      scriptPath,
		Environment: "production",
		Timeout:     30 * time.Second,
	}

	var buf bytes.Buffer
	if err := RunWithOutput(context.Background(), cfg, queue.Job{Commit: newCommit, DeliveryID: "del-99"}, &buf); err != nil {
		t.Fatalf("deploy failed: %v", err)
	}

	head := mustGit(t, checkoutDir, "rev-parse", "HEAD")
	if head != newCommit {
		t.Fatalf("checkout HEAD = %s, want %s", head, newCommit)
	}

	data, err := os.ReadFile(recordPath)
	if err != nil {
		t.Fatal(err)
	}
	got := string(data)
	for _, want := range []string{
		"arg=production",
		"managed=1",
		"commit=" + newCommit,
		"branch=main",
		"repo=owner/demo",
		"dir=" + checkoutDir,
		"project_root=" + checkoutDir,
		"secret=\n",
	} {
		if !strings.Contains(got, want) {
			t.Fatalf("expected %q in script output:\n%s", want, got)
		}
	}
}

func TestDeployReportsStepMarkerAndOutputOnScriptFailure(t *testing.T) {
	checkoutDir, newCommit := setupGitFixture(t)
	prevHead := mustGit(t, checkoutDir, "rev-parse", "HEAD")
	scriptPath := filepath.Join(t.TempDir(), "fail.sh")
	script := `#!/usr/bin/env bash
echo "::step::migrasi database"
echo "applying migration 0042..."
echo "FATAL: column users.role does not exist" >&2
exit 1
`
	if err := os.WriteFile(scriptPath, []byte(script), 0o644); err != nil {
		t.Fatal(err)
	}

	cfg := config.Config{
		AppName:     "DemoApp",
		Repository:  "owner/demo",
		Branch:      "main",
		Directory:   checkoutDir,
		Script:      scriptPath,
		Environment: "staging",
		Timeout:     30 * time.Second,
	}

	var buf bytes.Buffer
	err := RunWithOutput(context.Background(), cfg, queue.Job{Commit: newCommit}, &buf)
	if err == nil {
		t.Fatal("expected deploy error")
	}

	var dErr *Error
	if !errors.As(err, &dErr) {
		t.Fatalf("expected *deploy.Error, got %T: %v", err, err)
	}
	if dErr.Stage != "migrasi database" {
		t.Fatalf("Stage = %q, want %q", dErr.Stage, "migrasi database")
	}
	if dErr.ExitCode != 1 {
		t.Fatalf("ExitCode = %d, want 1", dErr.ExitCode)
	}
	if !strings.Contains(dErr.Detail, "FATAL: column users.role does not exist") {
		t.Fatalf("Detail missing script error output: %q", dErr.Detail)
	}
	if head := mustGit(t, checkoutDir, "rev-parse", "HEAD"); head != prevHead {
		t.Fatalf("expected git rollback to %s after script failure, got %s", prevHead, head)
	}
}

func TestDeployCancelInProgressAndNoCancelBoundary(t *testing.T) {
	checkoutDir, newCommit := setupGitFixture(t)
	prevHead := mustGit(t, checkoutDir, "rev-parse", "HEAD")
	markerFile := filepath.Join(t.TempDir(), "started")
	scriptPath := filepath.Join(t.TempDir(), "build-cancel.sh")
	script := `#!/usr/bin/env bash
echo "::step::Build image (api web)"
touch "` + markerFile + `"
sleep 30
`
	if err := os.WriteFile(scriptPath, []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}

	cfg := config.Config{
		AppName:     "DemoApp",
		Repository:  "owner/demo",
		Branch:      "main",
		Directory:   checkoutDir,
		Script:      scriptPath,
		Environment: "staging",
		Timeout:     30 * time.Second,
	}

	ctrl := NewCancelController()
	errCh := make(chan error, 1)
	go func() {
		var buf bytes.Buffer
		errCh <- RunWithCancel(context.Background(), cfg, queue.Job{Commit: newCommit}, &buf, ctrl)
	}()

	deadline := time.Now().Add(5 * time.Second)
	for time.Now().Before(deadline) {
		if _, err := os.Stat(markerFile); err == nil {
			break
		}
		time.Sleep(20 * time.Millisecond)
	}

	if !ctrl.CancelIfSuperseded(strings.Repeat("f", 40)) {
		t.Fatal("expected CancelIfSuperseded to cancel active build")
	}

	err := <-errCh
	if !errors.Is(err, ErrSuperseded) {
		t.Fatalf("expected ErrSuperseded, got %v", err)
	}
	if head := mustGit(t, checkoutDir, "rev-parse", "HEAD"); head != prevHead {
		t.Fatalf("expected git rollback to %s after cancel, got %s", prevHead, head)
	}

	// Once ::no-cancel:: is emitted (migration/recreate), CancelIfSuperseded must refuse cancellation.
	criticalMarker := filepath.Join(t.TempDir(), "critical")
	critScriptPath := filepath.Join(t.TempDir(), "critical.sh")
	critScript := `#!/usr/bin/env bash
echo "::no-cancel::"
echo "::step::Menjalankan migrasi (migration)"
touch "` + criticalMarker + `"
sleep 0.3
`
	if err := os.WriteFile(critScriptPath, []byte(critScript), 0o755); err != nil {
		t.Fatal(err)
	}
	cfg.Script = critScriptPath

	go func() {
		var buf bytes.Buffer
		errCh <- RunWithCancel(context.Background(), cfg, queue.Job{Commit: newCommit}, &buf, ctrl)
	}()

	deadline = time.Now().Add(5 * time.Second)
	for time.Now().Before(deadline) {
		if _, err := os.Stat(criticalMarker); err == nil {
			break
		}
		time.Sleep(20 * time.Millisecond)
	}

	if ctrl.CancelIfSuperseded(strings.Repeat("e", 40)) {
		t.Fatal("expected CancelIfSuperseded to be blocked after ::no-cancel::")
	}
	if err := <-errCh; err != nil {
		t.Fatalf("expected critical deploy to complete, got %v", err)
	}
}

func TestDeployRefusesDirtyCheckout(t *testing.T) {
	checkoutDir, newCommit := setupGitFixture(t)
	if err := os.WriteFile(filepath.Join(checkoutDir, "dirty.tmp"), []byte("dirty"), 0o644); err != nil {
		t.Fatal(err)
	}

	cfg := config.Config{
		Repository:  "owner/demo",
		Branch:      "main",
		Directory:   checkoutDir,
		Script:      "/bin/true",
		Environment: "staging",
		Timeout:     30 * time.Second,
	}

	var buf bytes.Buffer
	err := RunWithOutput(context.Background(), cfg, queue.Job{Commit: newCommit}, &buf)
	var dErr *Error
	if !errors.As(err, &dErr) || dErr.Stage != "validasi checkout git" || !strings.Contains(dErr.Detail, "dirty.tmp") {
		t.Fatalf("expected dirty checkout deploy.Error, got %v", err)
	}
}
