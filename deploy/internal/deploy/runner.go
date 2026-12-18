package deploy

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"syscall"
	"time"

	"deployd/internal/config"
	"deployd/internal/notify"
	"deployd/internal/queue"
)

const (
	stepMarkerPrefix = "::step::"
	noCancelMarker   = "::no-cancel::"
)

// ErrSuperseded indicates a build was cancelled because a newer commit arrived.
var ErrSuperseded = errors.New("deployment superseded by newer commit")

var (
	staleLockPattern = regexp.MustCompile(`index\.lock|Another git process seems to be running`)
	ansiPattern      = regexp.MustCompile(`\x1b\[[0-9;?]*[A-Za-z]`)
)

// CancelController tracks whether the active script is still in a safe-to-cancel
// phase (before migration/recreate) so a newer push can supersede an in-progress build.
type CancelController struct {
	mu          sync.Mutex
	commit      string
	cancellable bool
	superseded  bool
	cancel      context.CancelFunc
}

func NewCancelController() *CancelController {
	return &CancelController{}
}

func (c *CancelController) EnterCancellable(commit string, cancel context.CancelFunc) {
	c.mu.Lock()
	c.commit = commit
	c.cancellable = true
	c.superseded = false
	c.cancel = cancel
	c.mu.Unlock()
}

func (c *CancelController) LeaveCancellable() {
	c.mu.Lock()
	c.cancellable = false
	c.cancel = nil
	c.mu.Unlock()
}

func (c *CancelController) CancelIfSuperseded(newCommit string) bool {
	c.mu.Lock()
	if !c.cancellable || c.cancel == nil || newCommit == "" || newCommit == c.commit {
		c.mu.Unlock()
		return false
	}
	c.cancellable = false
	c.superseded = true
	cancel := c.cancel
	c.cancel = nil
	c.mu.Unlock()

	cancel()
	return true
}

func (c *CancelController) ConsumeSuperseded() bool {
	c.mu.Lock()
	v := c.superseded
	c.superseded = false
	c.mu.Unlock()
	return v
}

type Error struct {
	Stage    string
	Detail   string
	ExitCode int
	Err      error
}

func (e *Error) Error() string {
	if e.Err != nil {
		return fmt.Sprintf("%s: %v", e.Stage, e.Err)
	}
	return fmt.Sprintf("%s: %s", e.Stage, e.Detail)
}

func (e *Error) Unwrap() error {
	return e.Err
}

// ScriptOutput mirrors script output to Mirror while parsing "::step::<name>"
// markers and retaining a bounded tail of cleaned lines for failure alerts.
type ScriptOutput struct {
	mirror     io.Writer
	maxLines   int
	onNoCancel func()

	mu           sync.Mutex
	partial      []byte
	lines        []string
	lastStep     string
	noCancelSent bool
}

func NewScriptOutput(mirror io.Writer, maxLines int) *ScriptOutput {
	if maxLines <= 0 {
		maxLines = 30
	}
	return &ScriptOutput{
		mirror:   mirror,
		maxLines: maxLines,
	}
}

func (s *ScriptOutput) Write(p []byte) (int, error) {
	if s.mirror != nil {
		_, _ = s.mirror.Write(p)
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	for _, b := range p {
		if b == '\n' || b == '\r' {
			s.consumeLineLocked(string(s.partial))
			s.partial = s.partial[:0]
			continue
		}
		if len(s.partial) < 4096 {
			s.partial = append(s.partial, b)
		}
	}
	return len(p), nil
}

// Flush processes any trailing partial line without a newline terminator.
func (s *ScriptOutput) Flush() {
	s.mu.Lock()
	defer s.mu.Unlock()
	if len(s.partial) > 0 {
		s.consumeLineLocked(string(s.partial))
		s.partial = s.partial[:0]
	}
}

func cleanLogLine(raw string) string {
	cleaned := ansiPattern.ReplaceAllString(raw, "")
	var b strings.Builder
	b.Grow(len(cleaned))
	for _, r := range cleaned {
		switch {
		case r == '\t':
			b.WriteByte(' ')
		case r < 0x20 || r == 0x7f:
			continue
		default:
			b.WriteRune(r)
		}
	}
	return strings.TrimSpace(b.String())
}

func isCriticalStep(step string) bool {
	lower := strings.ToLower(step)
	return strings.Contains(lower, "migra") || strings.Contains(lower, "recreate")
}

func (s *ScriptOutput) triggerNoCancelLocked() {
	if s.noCancelSent {
		return
	}
	s.noCancelSent = true
	if s.onNoCancel != nil {
		s.onNoCancel()
	}
}

func (s *ScriptOutput) consumeLineLocked(raw string) {
	line := cleanLogLine(raw)
	if line == "" {
		return
	}
	if line == noCancelMarker {
		s.triggerNoCancelLocked()
		return
	}
	if strings.HasPrefix(line, stepMarkerPrefix) {
		step := strings.TrimSpace(strings.TrimPrefix(line, stepMarkerPrefix))
		if step != "" {
			s.lastStep = step
			if isCriticalStep(step) {
				s.triggerNoCancelLocked()
			}
		}
		return
	}
	s.lines = append(s.lines, line)
	if len(s.lines) > s.maxLines {
		s.lines = s.lines[len(s.lines)-s.maxLines:]
	}
}

// LastStep returns the most recent "::step::" label emitted by the script.
func (s *ScriptOutput) LastStep() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.lastStep
}

func (s *ScriptOutput) Tail(maxLines int) string {
	s.Flush()
	s.mu.Lock()
	defer s.mu.Unlock()

	if len(s.lines) == 0 {
		return ""
	}
	start := 0
	if maxLines > 0 && len(s.lines) > maxLines {
		start = len(s.lines) - maxLines
	}
	return strings.Join(s.lines[start:], "\n")
}

func FormatLocalChanges(directory, status string, maxLines int) string {
	rawLines := strings.Split(strings.TrimRight(status, "\r\n"), "\n")
	changed := make([]string, 0, len(rawLines))
	for _, line := range rawLines {
		if strings.TrimSpace(line) != "" {
			changed = append(changed, line)
		}
	}

	var b strings.Builder
	fmt.Fprintf(&b, "Checkout di %s memiliki perubahan lokal; deployment ditolak.", directory)
	if len(changed) == 0 {
		return b.String()
	}

	b.WriteString("\nFile berubah:")
	shown := len(changed)
	if shown > maxLines {
		shown = maxLines
	}
	for _, line := range changed[:shown] {
		b.WriteString("\n")
		b.WriteString(line)
	}
	if len(changed) > shown {
		fmt.Fprintf(&b, "\n... (+%d file lainnya)", len(changed)-shown)
	}
	return b.String()
}

// ClearStaleLock removes .git/index.lock only when it is old enough (>5m)
// that no live git process can still own it.
func ClearStaleLock(dir string) {
	path := filepath.Join(dir, ".git", "index.lock")
	info, err := os.Stat(path)
	if err != nil || time.Since(info.ModTime()) < 5*time.Minute {
		return
	}
	if err := os.Remove(path); err == nil {
		log.Printf("removed stale git lock path=%s age=%s", path, time.Since(info.ModTime()).Round(time.Second))
	}
}

func sanitizedEnv(extraEnv []string) []string {
	env := make([]string, 0, len(os.Environ())+len(extraEnv))
	for _, value := range os.Environ() {
		if strings.HasPrefix(value, "DEPLOY_WEBHOOK_SECRET=") || strings.HasPrefix(value, "DISCORD_WEBHOOK_URL=") {
			continue
		}
		env = append(env, value)
	}
	return append(env, extraEnv...)
}

func configureProcessGroup(cmd *exec.Cmd) {
	cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	cmd.Cancel = func() error {
		if cmd.Process == nil {
			return nil
		}
		return syscall.Kill(-cmd.Process.Pid, syscall.SIGKILL)
	}
	cmd.WaitDelay = 5 * time.Second
}

// RunGit runs a git command in dir with process-group cleanup and secret scrubbing.
func RunGit(ctx context.Context, dir string, args ...string) (string, error) {
	cmd := exec.CommandContext(ctx, "git", args...)
	cmd.Dir = dir
	configureProcessGroup(cmd)
	var output bytes.Buffer
	cmd.Stdout = &output
	cmd.Stderr = &output
	cmd.Env = sanitizedEnv([]string{"GIT_TERMINAL_PROMPT=0"})

	err := cmd.Run()
	if err != nil {
		out := strings.TrimSpace(output.String())
		if out != "" {
			return "", fmt.Errorf("git failed: %w: %s", err, out)
		}
		return "", fmt.Errorf("git failed: %w", err)
	}
	return strings.TrimRight(output.String(), "\r\n"), nil
}

func resolveScriptCommand(ctx context.Context, c config.Config) (*exec.Cmd, error) {
	info, err := os.Stat(c.Script)
	if err != nil {
		return nil, err
	}
	if info.IsDir() {
		return nil, fmt.Errorf("DEPLOY_SCRIPT %q is a directory", c.Script)
	}
	if info.Mode().Perm()&0o111 != 0 {
		return exec.CommandContext(ctx, c.Script, c.Environment), nil
	}
	return exec.CommandContext(ctx, "bash", c.Script, c.Environment), nil
}

func runScript(ctx context.Context, c config.Config, job queue.Job, mirror io.Writer, onNoCancel func()) (*ScriptOutput, error) {
	cmd, err := resolveScriptCommand(ctx, c)
	if err != nil {
		return nil, err
	}
	cmd.Dir = c.Directory
	configureProcessGroup(cmd)

	out := NewScriptOutput(mirror, 30)
	out.onNoCancel = onNoCancel
	cmd.Stdout = out
	cmd.Stderr = out

	extraEnv := []string{
		"DEPLOYD_MANAGED=1",
		"DEPLOY_APP_NAME=" + c.AppName,
		"DEPLOY_REPOSITORY=" + c.Repository,
		"DEPLOY_BRANCH=" + c.Branch,
		"DEPLOY_DIRECTORY=" + c.Directory,
		"PROJECT_ROOT=" + c.Directory,
		"DEPLOY_ENVIRONMENT=" + c.Environment,
		"DEPLOY_COMMIT=" + job.Commit,
	}
	if job.DeliveryID != "" {
		extraEnv = append(extraEnv, "DEPLOY_DELIVERY_ID="+job.DeliveryID)
	}
	cmd.Env = sanitizedEnv(extraEnv)

	err = cmd.Run()
	out.Flush()
	return out, err
}

func classifyScriptError(ctx context.Context, timeout time.Duration, out *ScriptOutput, err error) *Error {
	stage := "script deploy"
	tail := ""
	if out != nil {
		if step := out.LastStep(); step != "" {
			stage = step
		}
		tail = out.Tail(15)
	}

	if errors.Is(ctx.Err(), context.DeadlineExceeded) {
		detail := fmt.Sprintf("Proses deploy melebihi batas waktu (%s) dan dihentikan paksa.", timeout)
		if tail != "" {
			detail += "\n" + tail
		}
		return &Error{
			Stage:  "timeout deployment (" + stage + ")",
			Detail: detail,
			Err:    err,
		}
	}

	var exitErr *exec.ExitError
	if errors.As(err, &exitErr) {
		code := exitErr.ExitCode()
		detail := tail
		if detail == "" {
			detail = fmt.Sprintf("Script deploy berhenti dengan exit code %d.", code)
		}
		return &Error{
			Stage:    stage,
			Detail:   detail,
			ExitCode: code,
			Err:      err,
		}
	}

	detail := err.Error()
	if tail != "" {
		detail += "\n" + tail
	}
	return &Error{
		Stage:  "menjalankan script deploy",
		Detail: detail,
		Err:    err,
	}
}

// Run validates the git checkout, fast-forwards to job.Commit, and executes
// the configured deployment script streaming output to os.Stdout.
func Run(ctx context.Context, c config.Config, job queue.Job) error {
	return RunWithCancel(ctx, c, job, os.Stdout, nil)
}

func RunWithOutput(ctx context.Context, c config.Config, job queue.Job, mirror io.Writer) error {
	return RunWithCancel(ctx, c, job, mirror, nil)
}

func rollbackGitCheckout(dir, fromCommit, toCommit string) {
	if toCommit == "" || toCommit == fromCommit {
		return
	}
	rollbackCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	if _, err := RunGit(rollbackCtx, dir, "reset", "--hard", toCommit); err != nil {
		log.Printf("git rollback failed dir=%s from=%s to=%s: %v", dir, fromCommit, toCommit, err)
		return
	}
	log.Printf("rolled back git checkout dir=%s from=%s to=%s", dir, fromCommit, toCommit)
}

// RunWithCancel executes the deployment with optional build-phase cancellation
// and rolls back git HEAD if the deployment script fails or is superseded.
func RunWithCancel(ctx context.Context, c config.Config, job queue.Job, mirror io.Writer, ctrl *CancelController) error {
	status, err := RunGit(ctx, c.Directory, "status", "--porcelain")
	if err != nil && staleLockPattern.MatchString(err.Error()) {
		ClearStaleLock(c.Directory)
		status, err = RunGit(ctx, c.Directory, "status", "--porcelain")
	}
	if err != nil {
		return &Error{Stage: "validasi checkout git", Detail: err.Error(), Err: err}
	}
	if strings.TrimSpace(status) != "" {
		detail := FormatLocalChanges(c.Directory, status, 10)
		return &Error{
			Stage:  "validasi checkout git",
			Detail: detail,
			Err:    fmt.Errorf("checkout %s has local changes; refusing deployment", c.Directory),
		}
	}

	branch, err := RunGit(ctx, c.Directory, "branch", "--show-current")
	if err != nil {
		return &Error{Stage: "validasi branch git", Detail: err.Error(), Err: err}
	}
	branch = strings.TrimSpace(branch)
	if branch != c.Branch {
		msg := fmt.Sprintf("checkout branch %q does not match configured branch %q", branch, c.Branch)
		return &Error{Stage: "validasi branch git", Detail: msg, Err: errors.New(msg)}
	}

	prevHead, err := RunGit(ctx, c.Directory, "rev-parse", "--verify", "HEAD")
	if err != nil {
		return &Error{Stage: "validasi checkout git", Detail: err.Error(), Err: err}
	}
	prevHead = strings.TrimSpace(prevHead)

	if _, err = RunGit(ctx, c.Directory, "fetch", "--no-tags", "origin", "+refs/heads/"+c.Branch+":refs/remotes/origin/"+c.Branch); err != nil {
		return &Error{Stage: "git fetch", Detail: err.Error(), Err: err}
	}

	remote, err := RunGit(ctx, c.Directory, "rev-parse", "--verify", "refs/remotes/origin/"+c.Branch+"^{commit}")
	if err != nil {
		return &Error{Stage: "verifikasi commit tip", Detail: err.Error(), Err: err}
	}
	remote = strings.TrimSpace(remote)
	if remote != job.Commit {
		msg := fmt.Sprintf("push commit %s is no longer branch tip (current %s)", job.Commit, remote)
		return &Error{Stage: "verifikasi commit tip", Detail: msg, Err: errors.New(msg)}
	}

	if _, err = RunGit(ctx, c.Directory, "merge", "--ff-only", job.Commit); err != nil {
		if !staleLockPattern.MatchString(err.Error()) {
			return &Error{Stage: "git merge --ff-only", Detail: err.Error(), Err: err}
		}
		ClearStaleLock(c.Directory)
		if _, err = RunGit(ctx, c.Directory, "merge", "--ff-only", job.Commit); err != nil {
			return &Error{Stage: "git merge --ff-only", Detail: err.Error(), Err: err}
		}
	}

	scriptCtx, cancelScript := context.WithCancel(ctx)
	defer cancelScript()

	var onNoCancel func()
	if ctrl != nil {
		ctrl.EnterCancellable(job.Commit, cancelScript)
		defer ctrl.LeaveCancellable()
		onNoCancel = ctrl.LeaveCancellable
	}

	out, err := runScript(scriptCtx, c, job, mirror, onNoCancel)
	if err != nil {
		rollbackGitCheckout(c.Directory, job.Commit, prevHead)
		if ctrl != nil && ctrl.ConsumeSuperseded() {
			return ErrSuperseded
		}
		return classifyScriptError(scriptCtx, c.Timeout, out, err)
	}
	return nil
}

func ReportResult(notifier *notify.Discord, c config.Config, job queue.Job, duration time.Duration, err error) {
	if err == nil {
		log.Printf("deployment completed app=%q repository=%s environment=%s commit=%s delivery=%s duration=%s",
			c.AppName, c.Repository, c.Environment, job.Commit, job.DeliveryID, notify.FormatDuration(duration))
		notifier.NotifySuccess(notify.SuccessReport{
			AppName:     c.AppName,
			Repository:  c.Repository,
			Environment: c.Environment,
			Branch:      c.Branch,
			Commit:      job.Commit,
			Duration:    duration,
		})
		return
	}

	if errors.Is(err, ErrSuperseded) {
		log.Printf("deployment superseded app=%q repository=%s environment=%s commit=%s delivery=%s duration=%s",
			c.AppName, c.Repository, c.Environment, job.Commit, job.DeliveryID, notify.FormatDuration(duration))
		return
	}

	log.Printf("deployment failed app=%q repository=%s environment=%s commit=%s delivery=%s duration=%s: %v",
		c.AppName, c.Repository, c.Environment, job.Commit, job.DeliveryID, notify.FormatDuration(duration), err)

	alert := notify.FailureAlert{
		AppName:     c.AppName,
		Repository:  c.Repository,
		Directory:   c.Directory,
		Environment: c.Environment,
		Branch:      c.Branch,
		Commit:      job.Commit,
		Stage:       "deployment",
		Detail:      err.Error(),
		Duration:    duration,
	}

	var dErr *Error
	if errors.As(err, &dErr) {
		alert.Stage = dErr.Stage
		alert.Detail = dErr.Detail
		alert.ExitCode = dErr.ExitCode
	}
	notifier.NotifyFailure(alert)
}
