package cli

import (
	"bufio"
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"

	"deployd/internal/config"
	"deployd/internal/deploy"
	"deployd/internal/notify"
	"deployd/internal/queue"
	"deployd/internal/webhook"
)

func Execute(args []string) int {
	if len(args) > 0 {
		switch args[0] {
		case "init":
			return RunInit(args[1:], os.Stdin, os.Stdout, os.Stderr, isTerminal(os.Stdin))
		case "check":
			return RunCheck(args[1:], os.Stdout, os.Stderr)
		case "serve":
			return RunServe(args[1:])
		case "help", "-h", "--help":
			PrintUsage(os.Stdout)
			return 0
		default:
			if !strings.HasPrefix(args[0], "-") {
				fmt.Fprintf(os.Stderr, "unknown command: %s\n\n", args[0])
				PrintUsage(os.Stderr)
				return 2
			}
			return RunServe(args)
		}
	}
	return RunServe(nil)
}

func PrintUsage(w io.Writer) {
	fmt.Fprint(w, `deployd - GitHub webhook deployment receiver

Usage:
  deployd [serve] [-env-file PATH]       Jalankan HTTP webhook receiver (default)
  deployd init [flags]                   Generate file env instance baru + secret acak
  deployd check [-env-file PATH]         Validasi config, checkout git, branch, dan script
  deployd help                           Tampilkan bantuan ini

Jalankan "deployd <command> -h" untuk melihat semua flag tiap subcommand.
`)
}

func RunServe(args []string) int {
	fs := flag.NewFlagSet("serve", flag.ContinueOnError)
	envFile := fs.String("env-file", "", "Path file env opsional (default baca env proses)")
	if err := fs.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return 0
		}
		return 2
	}

	getenv, err := config.LookupWithFile(*envFile)
	if err != nil {
		log.Printf("failed to load env file: %v", err)
		return 1
	}

	c, err := config.LoadFromEnv(getenv)
	if err != nil {
		log.Printf("invalid configuration: %v", err)
		return 1
	}

	notifier := notify.NewDiscord(
		c.DiscordWebhookURL,
		c.DiscordSuccessGIF,
		c.DiscordFailureGIF,
		c.NotifySuccess,
		c.AlertCooldown,
	)
	q := queue.New()
	deliveries := webhook.NewDeliveryCache(15*time.Minute, 512)
	cancelCtrl := deploy.NewCancelController()
	if c.CancelInProgress {
		q.SetOnEnqueue(func(newJob queue.Job) {
			if cancelCtrl.CancelIfSuperseded(newJob.Commit) {
				log.Printf("cancelling in-progress build app=%q repository=%s environment=%s new_commit=%s",
					c.AppName, c.Repository, c.Environment, newJob.Commit)
			}
		})
	}

	sigCtx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	workerCtx, cancelWorker := context.WithCancel(context.Background())
	defer cancelWorker()

	var workers sync.WaitGroup
	workers.Add(1)
	go func() {
		defer workers.Done()
		for {
			job, ok := q.Next(workerCtx)
			if !ok {
				return
			}
			startedAt := time.Now()
			jobCtx, cancel := context.WithTimeout(workerCtx, c.Timeout)
			log.Printf("starting deployment app=%q repository=%s branch=%s environment=%s commit=%s delivery=%s",
				c.AppName, c.Repository, c.Branch, c.Environment, job.Commit, job.DeliveryID)
			err := deploy.RunWithCancel(jobCtx, c, job, os.Stdout, cancelCtrl)
			cancel()
			if err != nil {
				deliveries.Forget(job.DeliveryID)
			}
			deploy.ReportResult(notifier, c, job, time.Since(startedAt), err)
		}
	}()

	server := &http.Server{
		Addr:              c.Listen,
		Handler:           webhook.NewHandler(c, q, deliveries),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		<-sigCtx.Done()
		log.Printf("shutdown signal received; stopping HTTP listener")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = server.Shutdown(shutdownCtx)
	}()

	log.Printf("listening on %s app=%q repository=%s branch=%s environment=%s",
		c.Listen, c.AppName, c.Repository, c.Branch, c.Environment)
	if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Printf("http server error: %v", err)
		return 1
	}

	stop()
	if dropped := q.Close(); dropped != nil {
		log.Printf("dropped queued unstarted deployment on shutdown commit=%s delivery=%s", dropped.Commit, dropped.DeliveryID)
	}

	done := make(chan struct{})
	go func() {
		workers.Wait()
		close(done)
	}()

	if c.ShutdownGrace == 0 {
		cancelWorker()
		<-done
		return 0
	}

	timer := time.NewTimer(c.ShutdownGrace)
	defer timer.Stop()
	select {
	case <-done:
		log.Printf("shutdown complete")
	case <-timer.C:
		log.Printf("shutdown grace period (%s) expired; cancelling active deployment", c.ShutdownGrace)
		cancelWorker()
		<-done
	}
	return 0
}

func generateRandomSecret(numBytes int) (string, error) {
	buf := make([]byte, numBytes)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return hex.EncodeToString(buf), nil
}

func formatEnvLine(key, val string) string {
	if strings.ContainsAny(val, " \t#\"'") {
		escaped := strings.ReplaceAll(val, `\`, `\\`)
		escaped = strings.ReplaceAll(escaped, `"`, `\"`)
		return fmt.Sprintf("%s=\"%s\"", key, escaped)
	}
	return fmt.Sprintf("%s=%s", key, val)
}

func promptValue(r *bufio.Reader, w io.Writer, label, defaultVal string) (string, error) {
	if defaultVal != "" {
		fmt.Fprintf(w, "%s [%s]: ", label, defaultVal)
	} else {
		fmt.Fprintf(w, "%s: ", label)
	}
	line, err := r.ReadString('\n')
	if err != nil && !errors.Is(err, io.EOF) {
		return "", err
	}
	trimmed := strings.TrimSpace(line)
	if trimmed == "" {
		return defaultVal, nil
	}
	return trimmed, nil
}

func isTerminal(f *os.File) bool {
	if f == nil {
		return false
	}
	info, err := f.Stat()
	if err != nil {
		return false
	}
	return info.Mode()&os.ModeCharDevice != 0
}

// RunInit generates a new instance env file with a 32-byte random secret.
func RunInit(args []string, stdin io.Reader, stdout, stderr io.Writer, interactive bool) int {
	fs := flag.NewFlagSet("init", flag.ContinueOnError)
	fs.SetOutput(stderr)

	outPath := fs.String("out", "", "Path file output env (wajib)")
	repo := fs.String("repo", "", "Repository GitHub (format owner/repo)")
	branch := fs.String("branch", "main", "Branch target")
	dir := fs.String("dir", "", "Path absolut direktori checkout Git")
	script := fs.String("script", "", "Path absolut script deploy")
	envName := fs.String("env", "production", "Nama environment (mis. production, staging)")
	appName := fs.String("app", "", "Nama aplikasi di log/Discord (opsional, default repository)")
	listen := fs.String("listen", "127.0.0.1:9080", "Alamat bind HTTP server")
	secret := fs.String("secret", "", "Webhook secret (opsional, otomatis generate 32 byte acak jika kosong)")
	discordURL := fs.String("discord", "", "URL Discord webhook (opsional)")
	timeout := fs.String("timeout", "30m", "Batas waktu deploy (durasi Go)")
	grace := fs.String("shutdown-grace", "2m", "Waktu tunggu graceful shutdown (durasi Go)")
	force := fs.Bool("force", false, "Timpa file output jika sudah ada")

	if err := fs.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return 0
		}
		return 2
	}

	if interactive && stdin != nil {
		reader := bufio.NewReader(stdin)
		var err error
		if *outPath == "" {
			*outPath, err = promptValue(reader, stdout, "File output env", "/etc/mtc-deployd/mtc-emdash-production.env")
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *repo == "" {
			*repo, err = promptValue(reader, stdout, "Repository GitHub (owner/repo)", "")
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *branch == "main" {
			*branch, err = promptValue(reader, stdout, "Branch target", *branch)
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *envName == "production" {
			*envName, err = promptValue(reader, stdout, "Environment", *envName)
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *dir == "" {
			*dir, err = promptValue(reader, stdout, "Direktori checkout absolut", "/srv/mtc-emdash-"+*envName)
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *script == "" {
			defaultScript := "/etc/mtc-deployd/scripts/podman.sh"
			*script, err = promptValue(reader, stdout, "Path script deploy absolut", defaultScript)
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *appName == "" {
			*appName, err = promptValue(reader, stdout, "Nama aplikasi (opsional)", *repo)
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *listen == "127.0.0.1:9080" {
			*listen, err = promptValue(reader, stdout, "Listen address", *listen)
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
		if *discordURL == "" {
			*discordURL, err = promptValue(reader, stdout, "Discord Webhook URL (kosongkan jika tidak dipakai)", "")
			if err != nil {
				fmt.Fprintf(stderr, "gagal membaca input: %v\n", err)
				return 1
			}
		}
	}

	if strings.TrimSpace(*outPath) == "" {
		fmt.Fprintln(stderr, "error: -out wajib diisi (mis. -out /etc/mtc-deployd/mtc-emdash-production.env)")
		return 2
	}

	if !*force {
		if _, err := os.Stat(*outPath); err == nil {
			fmt.Fprintf(stderr, "error: file %s sudah ada (gunakan -force untuk menimpa)\n", *outPath)
			return 1
		}
	}

	finalSecret := strings.TrimSpace(*secret)
	if finalSecret == "" {
		var err error
		finalSecret, err = generateRandomSecret(32)
		if err != nil {
			fmt.Fprintf(stderr, "error: gagal generate secret: %v\n", err)
			return 1
		}
	}

	finalApp := strings.TrimSpace(*appName)
	if finalApp == "" {
		finalApp = strings.TrimSpace(*repo)
	}

	envMap := map[string]string{
		"DEPLOY_WEBHOOK_SECRET": finalSecret,
		"DEPLOY_REPOSITORY":     strings.TrimSpace(*repo),
		"DEPLOY_BRANCH":         strings.TrimSpace(*branch),
		"DEPLOY_DIRECTORY":      strings.TrimSpace(*dir),
		"DEPLOY_SCRIPT":         strings.TrimSpace(*script),
		"DEPLOY_ENVIRONMENT":    strings.TrimSpace(*envName),
		"DEPLOY_LISTEN":         strings.TrimSpace(*listen),
		"DEPLOY_APP_NAME":       finalApp,
		"DEPLOY_TIMEOUT":        strings.TrimSpace(*timeout),
		"DEPLOY_SHUTDOWN_GRACE": strings.TrimSpace(*grace),
		"DISCORD_WEBHOOK_URL":   strings.TrimSpace(*discordURL),
		"DEPLOY_NOTIFY_SUCCESS": "true",
		"DEPLOY_ALERT_COOLDOWN": "2m",
	}

	if _, err := config.LoadFromEnv(func(k string) string { return envMap[k] }); err != nil {
		fmt.Fprintf(stderr, "error: konfigurasi tidak valid: %v\n", err)
		return 1
	}

	content := strings.Join([]string{
		"# Generated by deployd init",
		formatEnvLine("DEPLOY_WEBHOOK_SECRET", envMap["DEPLOY_WEBHOOK_SECRET"]),
		formatEnvLine("DEPLOY_REPOSITORY", envMap["DEPLOY_REPOSITORY"]),
		formatEnvLine("DEPLOY_BRANCH", envMap["DEPLOY_BRANCH"]),
		formatEnvLine("DEPLOY_DIRECTORY", envMap["DEPLOY_DIRECTORY"]),
		formatEnvLine("DEPLOY_SCRIPT", envMap["DEPLOY_SCRIPT"]),
		formatEnvLine("DEPLOY_ENVIRONMENT", envMap["DEPLOY_ENVIRONMENT"]),
		"",
		formatEnvLine("DEPLOY_LISTEN", envMap["DEPLOY_LISTEN"]),
		formatEnvLine("DEPLOY_APP_NAME", envMap["DEPLOY_APP_NAME"]),
		formatEnvLine("DEPLOY_TIMEOUT", envMap["DEPLOY_TIMEOUT"]),
		formatEnvLine("DEPLOY_SHUTDOWN_GRACE", envMap["DEPLOY_SHUTDOWN_GRACE"]),
		"",
		formatEnvLine("DISCORD_WEBHOOK_URL", envMap["DISCORD_WEBHOOK_URL"]),
		formatEnvLine("DEPLOY_NOTIFY_SUCCESS", envMap["DEPLOY_NOTIFY_SUCCESS"]),
		formatEnvLine("DEPLOY_ALERT_COOLDOWN", envMap["DEPLOY_ALERT_COOLDOWN"]),
		formatEnvLine("DISCORD_SUCCESS_GIF", config.DefaultDiscordSuccessGIF),
		formatEnvLine("DISCORD_FAILURE_GIF", config.DefaultDiscordFailureGIF),
		"",
	}, "\n")

	if parent := filepath.Dir(*outPath); parent != "" && parent != "." {
		if err := os.MkdirAll(parent, 0o755); err != nil {
			fmt.Fprintf(stderr, "error: gagal membuat direktori %s: %v\n", parent, err)
			return 1
		}
	}

	if err := os.WriteFile(*outPath, []byte(content), 0o600); err != nil {
		fmt.Fprintf(stderr, "error: gagal menulis %s: %v\n", *outPath, err)
		return 1
	}

	fmt.Fprintf(stdout, "✔ Config tersimpan di %s (chmod 600)\n", *outPath)
	fmt.Fprintf(stdout, "  Webhook Secret : %s\n", finalSecret)
	fmt.Fprintf(stdout, "  Listen Address : %s\n", envMap["DEPLOY_LISTEN"])
	fmt.Fprintf(stdout, "  Validasi       : deployd check -env-file %s\n", *outPath)
	return 0
}

// RunCheck validates config, git checkout cleanliness/branch, and deploy script availability.
func RunCheck(args []string, stdout, stderr io.Writer) int {
	fs := flag.NewFlagSet("check", flag.ContinueOnError)
	fs.SetOutput(stderr)
	envFile := fs.String("env-file", "", "Path file env untuk divalidasi (opsional, default baca env proses)")

	if err := fs.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return 0
		}
		return 2
	}

	pass := func(label, detail string) {
		fmt.Fprintf(stdout, "  [OK]   %-22s %s\n", label, detail)
	}
	fail := func(label, detail string) {
		fmt.Fprintf(stdout, "  [FAIL] %-22s %s\n", label, detail)
	}

	failed := 0

	getenv, err := config.LookupWithFile(*envFile)
	if err != nil {
		fail("env-file", err.Error())
		return 1
	}
	if *envFile != "" {
		pass("env-file", *envFile)
	}

	c, err := config.LoadFromEnv(getenv)
	if err != nil {
		fail("config", err.Error())
		return 1
	}
	pass("config", fmt.Sprintf("app=%q repo=%s branch=%s env=%s", c.AppName, c.Repository, c.Branch, c.Environment))

	if _, _, err := net.SplitHostPort(c.Listen); err != nil {
		fail("listen", fmt.Sprintf("invalid DEPLOY_LISTEN %q: %v", c.Listen, err))
		failed++
	} else {
		pass("listen", c.Listen)
	}

	dirInfo, err := os.Stat(c.Directory)
	if err != nil || !dirInfo.IsDir() {
		fail("directory", fmt.Sprintf("direktori tidak ditemukan: %s", c.Directory))
		failed++
	} else {
		pass("directory", c.Directory)

		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		if _, err := exec.LookPath("git"); err != nil {
			fail("git", "binary git tidak ditemukan di PATH")
			failed++
		} else {
			if _, err := deploy.RunGit(ctx, c.Directory, "rev-parse", "--is-inside-work-tree"); err != nil {
				fail("git worktree", err.Error())
				failed++
			} else {
				pass("git worktree", "valid git repository")

				if remoteURL, err := deploy.RunGit(ctx, c.Directory, "remote", "get-url", "origin"); err != nil {
					fail("git remote", "remote 'origin' tidak ditemukan")
					failed++
				} else {
					pass("git remote", "origin -> "+strings.TrimSpace(remoteURL))
				}

				if branch, err := deploy.RunGit(ctx, c.Directory, "branch", "--show-current"); err != nil {
					fail("git branch", err.Error())
					failed++
				} else if strings.TrimSpace(branch) != c.Branch {
					fail("git branch", fmt.Sprintf("checkout berada di %q, seharusnya %q", strings.TrimSpace(branch), c.Branch))
					failed++
				} else {
					pass("git branch", c.Branch)
				}

				if status, err := deploy.RunGit(ctx, c.Directory, "status", "--porcelain"); err != nil {
					fail("git status", err.Error())
					failed++
				} else if strings.TrimSpace(status) != "" {
					fail("git status", "checkout memiliki perubahan lokal (harus bersih)")
					failed++
				} else {
					pass("git status", "clean")
				}
			}
		}
	}

	scriptInfo, err := os.Stat(c.Script)
	if err != nil {
		fail("script", fmt.Sprintf("script tidak ditemukan: %s", c.Script))
		failed++
	} else if scriptInfo.IsDir() {
		fail("script", fmt.Sprintf("DEPLOY_SCRIPT adalah direktori: %s", c.Script))
		failed++
	} else if scriptInfo.Mode().Perm()&0o111 != 0 {
		pass("script", c.Script+" (executable)")
	} else {
		if _, err := exec.LookPath("bash"); err != nil {
			fail("script", "script tidak executable (+x) dan bash tidak ditemukan")
			failed++
		} else {
			pass("script", c.Script+" (dijalankan via bash)")
		}
	}

	if c.DiscordWebhookURL != "" {
		pass("discord", fmt.Sprintf("aktif (notify_success=%v, cooldown=%s)", c.NotifySuccess, c.AlertCooldown))
	} else {
		pass("discord", "nonaktif (DISCORD_WEBHOOK_URL kosong)")
	}

	if failed > 0 {
		fmt.Fprintf(stdout, "\n✖ %d pengecekan gagal.\n", failed)
		return 1
	}
	fmt.Fprintf(stdout, "\n✔ Semua pengecekan lulus; siap dijalankan.\n")
	return 0
}
