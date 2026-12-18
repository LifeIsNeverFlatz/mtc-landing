package notify

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"
)

type FailureAlert struct {
	AppName     string
	Repository  string
	Directory   string
	Environment string
	Branch      string
	Commit      string
	Stage       string
	Detail      string
	ExitCode    int
	Duration    time.Duration
}

type SuccessReport struct {
	AppName     string
	Repository  string
	Environment string
	Branch      string
	Commit      string
	Duration    time.Duration
}

// Discord sends deployment embeds to a Discord webhook with deduplication
// cooldown and HTTP 429 rate-limit handling.
type Discord struct {
	webhookURL       string
	successGIF       string
	failureGIF       string
	notifySuccessOn  bool
	cooldown         time.Duration
	retryDelay       time.Duration
	client           *http.Client
	now              func() time.Time
	mu               sync.Mutex
	lastSignature    string
	lastSentAt       time.Time
	rateLimitedUntil time.Time
}

func newDiscordHTTPClient() *http.Client {
	dialer := &net.Dialer{
		Timeout:   8 * time.Second,
		KeepAlive: 30 * time.Second,
	}
	transport := http.DefaultTransport.(*http.Transport).Clone()
	// Utamakan tcp4 agar tidak tertahan query AAAA/IPv6 yang bermasalah di VPS.
	transport.DialContext = func(ctx context.Context, network, addr string) (net.Conn, error) {
		host, _, err := net.SplitHostPort(addr)
		if err == nil && !strings.Contains(host, ":") {
			conn, dialErr := dialer.DialContext(ctx, "tcp4", addr)
			if dialErr == nil {
				return conn, nil
			}
			if fallbackConn, fbErr := dialer.DialContext(ctx, network, addr); fbErr == nil {
				return fallbackConn, nil
			}
			return nil, dialErr
		}
		return dialer.DialContext(ctx, network, addr)
	}
	transport.TLSHandshakeTimeout = 8 * time.Second
	return &http.Client{
		Timeout:   15 * time.Second,
		Transport: transport,
	}
}

func sanitizeHTTPError(err error) string {
	if err == nil {
		return ""
	}
	var uErr *url.Error
	if errors.As(err, &uErr) {
		return fmt.Sprintf("%s: %v", uErr.Op, uErr.Err)
	}
	return err.Error()
}

func NewDiscord(webhookURL, successGIF, failureGIF string, notifySuccess bool, cooldown time.Duration) *Discord {
	return &Discord{
		webhookURL:      strings.TrimSpace(webhookURL),
		successGIF:      strings.TrimSpace(successGIF),
		failureGIF:      strings.TrimSpace(failureGIF),
		notifySuccessOn: notifySuccess,
		cooldown:        cooldown,
		retryDelay:      time.Second,
		client:          newDiscordHTTPClient(),
		now:             time.Now,
	}
}

// TruncateDetail trims, escapes triple backticks, and keeps the trailing
// portion of text up to limit runes.
func TruncateDetail(text string, limit int) string {
	clean := strings.TrimSpace(strings.ReplaceAll(text, "\r", ""))
	clean = strings.ReplaceAll(clean, "```", "'''")
	if clean == "" {
		return "Tidak ada detail tambahan; cek log deployd."
	}
	runes := []rune(clean)
	if len(runes) <= limit {
		return clean
	}
	if limit <= 3 {
		return string(runes[:limit])
	}
	return "..." + string(runes[len(runes)-(limit-3):])
}

func shortCommitHash(commit string) string {
	if len(commit) > 12 {
		return commit[:12]
	}
	return commit
}

func FormatDuration(d time.Duration) string {
	if d < time.Second {
		return "<1s"
	}
	total := int(d.Round(time.Second).Seconds())
	if total < 60 {
		return fmt.Sprintf("%ds", total)
	}
	mins := total / 60
	secs := total % 60
	if mins < 60 {
		return fmt.Sprintf("%dm %02ds", mins, secs)
	}
	hours := mins / 60
	mins = mins % 60
	return fmt.Sprintf("%dh %02dm %02ds", hours, mins, secs)
}

// ParseRetryAfter converts a Retry-After header (seconds) into a capped duration.
func ParseRetryAfter(header string) time.Duration {
	if seconds, err := strconv.ParseFloat(strings.TrimSpace(header), 64); err == nil && seconds > 0 {
		d := time.Duration(seconds * float64(time.Second))
		if d > 5*time.Minute {
			return 5 * time.Minute
		}
		return d
	}
	return 30 * time.Second
}

func (n *Discord) ResetCooldown() {
	if n == nil {
		return
	}
	n.mu.Lock()
	defer n.mu.Unlock()
	n.lastSignature = ""
	n.lastSentAt = time.Time{}
}

type embedField struct {
	Name   string `json:"name"`
	Value  string `json:"value"`
	Inline bool   `json:"inline,omitempty"`
}

type embedFooter struct {
	Text string `json:"text"`
}

type embedImage struct {
	URL string `json:"url"`
}

type embed struct {
	Title     string       `json:"title"`
	Color     int          `json:"color"`
	Fields    []embedField `json:"fields"`
	Image     *embedImage  `json:"image,omitempty"`
	Footer    embedFooter  `json:"footer"`
	Timestamp string       `json:"timestamp"`
}

func (n *Discord) postEmbed(kind string, e embed) bool {
	payload := struct {
		Embeds []embed `json:"embeds"`
	}{
		Embeds: []embed{e},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		log.Printf("failed to marshal discord %s payload: %v", kind, err)
		return false
	}

	const maxAttempts = 2
	for attempt := 1; attempt <= maxAttempts; attempt++ {
		reqCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		req, err := http.NewRequestWithContext(reqCtx, http.MethodPost, n.webhookURL, bytes.NewReader(body))
		if err != nil {
			cancel()
			log.Printf("failed to build discord %s request: %s", kind, sanitizeHTTPError(err))
			return false
		}
		req.Header.Set("Content-Type", "application/json")

		resp, err := n.client.Do(req)
		if err != nil {
			cancel()
			if attempt < maxAttempts {
				if n.retryDelay > 0 {
					time.Sleep(n.retryDelay)
				}
				continue
			}
			log.Printf("discord %s notification failed: %s", kind, sanitizeHTTPError(err))
			return false
		}

		statusCode := resp.StatusCode
		retryAfter := resp.Header.Get("Retry-After")
		_, _ = io.Copy(io.Discard, resp.Body)
		_ = resp.Body.Close()
		cancel()

		if statusCode == http.StatusTooManyRequests {
			wait := ParseRetryAfter(retryAfter)
			n.mu.Lock()
			n.rateLimitedUntil = n.now().Add(wait)
			n.mu.Unlock()
			log.Printf("discord rate-limited %s alert (429); pausing for %s", kind, wait)
			return false
		}
		if statusCode >= 500 && attempt < maxAttempts {
			if n.retryDelay > 0 {
				time.Sleep(n.retryDelay)
			}
			continue
		}
		if statusCode < 200 || statusCode >= 300 {
			log.Printf("discord rejected %s notification status=%d", kind, statusCode)
			return false
		}
		return true
	}
	return false
}

// NotifySuccess resets failure cooldown and sends a green Discord embed when enabled.
func (n *Discord) NotifySuccess(report SuccessReport) bool {
	if n == nil {
		return false
	}
	n.ResetCooldown()
	if n.webhookURL == "" || !n.notifySuccessOn {
		return false
	}

	now := n.now()
	n.mu.Lock()
	if now.Before(n.rateLimitedUntil) {
		until := n.rateLimitedUntil
		n.mu.Unlock()
		log.Printf("skipping discord success alert app=%q environment=%s during rate-limit cooldown until=%s", report.AppName, report.Environment, until.Format(time.RFC3339))
		return false
	}
	n.mu.Unlock()

	e := embed{
		Title: fmt.Sprintf("✅ %s deploy berhasil", report.AppName),
		Color: 5763719,
		Fields: []embedField{
			{Name: "Environment", Value: "`" + report.Environment + "`", Inline: true},
			{Name: "Durasi", Value: "`" + FormatDuration(report.Duration) + "`", Inline: true},
			{Name: "Commit", Value: "`" + shortCommitHash(report.Commit) + "`", Inline: true},
			{Name: "Repository", Value: "`" + report.Repository + "`", Inline: true},
			{Name: "Branch", Value: "`" + report.Branch + "`", Inline: true},
		},
		Footer:    embedFooter{Text: fmt.Sprintf("%s · %s", report.AppName, report.Environment)},
		Timestamp: now.UTC().Format(time.RFC3339),
	}
	if n.successGIF != "" {
		e.Image = &embedImage{URL: n.successGIF}
	}

	return n.postEmbed("success", e)
}

// NotifyFailure sends a red Discord embed unless suppressed by cooldown or 429 backoff.
func (n *Discord) NotifyFailure(alert FailureAlert) bool {
	if n == nil || n.webhookURL == "" {
		return false
	}

	trimmedDetail := TruncateDetail(alert.Detail, 900)
	sig := alert.Repository + "|" + alert.Environment + "|" + alert.Stage + "|" + TruncateDetail(alert.Detail, 120)

	now := n.now()
	n.mu.Lock()
	if now.Before(n.rateLimitedUntil) {
		until := n.rateLimitedUntil
		n.mu.Unlock()
		log.Printf("skipping discord failure alert app=%q environment=%s during rate-limit cooldown until=%s", alert.AppName, alert.Environment, until.Format(time.RFC3339))
		return false
	}
	if n.lastSignature == sig && !n.lastSentAt.IsZero() && now.Sub(n.lastSentAt) < n.cooldown {
		n.mu.Unlock()
		log.Printf("skipping duplicate discord failure alert app=%q environment=%s stage=%q cooldown=%s", alert.AppName, alert.Environment, alert.Stage, n.cooldown)
		return false
	}
	n.mu.Unlock()

	fields := []embedField{
		{Name: "Environment", Value: "`" + alert.Environment + "`", Inline: true},
	}
	if alert.ExitCode != 0 {
		fields = append(fields, embedField{Name: "Exit code", Value: fmt.Sprintf("`%d`", alert.ExitCode), Inline: true})
	}
	fields = append(fields,
		embedField{Name: "Commit", Value: "`" + shortCommitHash(alert.Commit) + "`", Inline: true},
		embedField{Name: "Repository", Value: "`" + alert.Repository + "`", Inline: true},
		embedField{Name: "Branch", Value: "`" + alert.Branch + "`", Inline: true},
	)
	if alert.Duration > 0 {
		fields = append(fields, embedField{Name: "Durasi", Value: "`" + FormatDuration(alert.Duration) + "`", Inline: true})
	}
	fields = append(fields,
		embedField{Name: "Tahap", Value: alert.Stage},
		embedField{Name: "Ringkasan Error", Value: "```text\n" + trimmedDetail + "\n```"},
	)

	e := embed{
		Title:     fmt.Sprintf("🚨 %s deploy gagal", alert.AppName),
		Color:     15548997,
		Fields:    fields,
		Footer:    embedFooter{Text: fmt.Sprintf("%s · %s", alert.AppName, alert.Environment)},
		Timestamp: now.UTC().Format(time.RFC3339),
	}
	if n.failureGIF != "" {
		e.Image = &embedImage{URL: n.failureGIF}
	}

	if !n.postEmbed("failure", e) {
		return false
	}

	n.mu.Lock()
	n.lastSignature = sig
	n.lastSentAt = now
	n.mu.Unlock()
	return true
}
