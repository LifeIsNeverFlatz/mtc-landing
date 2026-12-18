package config

import (
	"bufio"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

const (
	DefaultDiscordSuccessGIF = "https://media.giphy.com/media/UxBrDCprihOSTfAIZM/giphy.gif"
	DefaultDiscordFailureGIF = "https://media.giphy.com/media/FKsrUaxsi3NHRUXSif/giphy.gif"
)

func resolveGIF(raw, fallback string) string {
	v := strings.TrimSpace(raw)
	if v == "" {
		return fallback
	}
	if strings.EqualFold(v, "none") || strings.EqualFold(v, "off") {
		return ""
	}
	return v
}

type Config struct {
	Secret            string
	AppName           string
	Repository        string
	Branch            string
	Directory         string
	Script            string
	Environment       string
	Listen            string
	DiscordWebhookURL string
	DiscordSuccessGIF string
	DiscordFailureGIF string
	NotifySuccess     bool
	CancelInProgress  bool
	Timeout           time.Duration
	ShutdownGrace     time.Duration
	AlertCooldown     time.Duration
}

func Load() (Config, error) {
	return LoadFromEnv(os.Getenv)
}

func LoadFromEnv(getenv func(string) string) (Config, error) {
	c := Config{
		Secret:            getenv("DEPLOY_WEBHOOK_SECRET"),
		AppName:           strings.TrimSpace(getenv("DEPLOY_APP_NAME")),
		Repository:        strings.TrimSpace(getenv("DEPLOY_REPOSITORY")),
		Branch:            strings.TrimSpace(getenv("DEPLOY_BRANCH")),
		Directory:         strings.TrimSpace(getenv("DEPLOY_DIRECTORY")),
		Script:            strings.TrimSpace(getenv("DEPLOY_SCRIPT")),
		Environment:       strings.TrimSpace(getenv("DEPLOY_ENVIRONMENT")),
		Listen:            strings.TrimSpace(getenv("DEPLOY_LISTEN")),
		DiscordWebhookURL: strings.TrimSpace(getenv("DISCORD_WEBHOOK_URL")),
		DiscordSuccessGIF: resolveGIF(getenv("DISCORD_SUCCESS_GIF"), DefaultDiscordSuccessGIF),
		DiscordFailureGIF: resolveGIF(getenv("DISCORD_FAILURE_GIF"), DefaultDiscordFailureGIF),
		NotifySuccess:     true,
		CancelInProgress:  true,
		Timeout:           30 * time.Minute,
		ShutdownGrace:     2 * time.Minute,
		AlertCooldown:     2 * time.Minute,
	}

	if c.Listen == "" {
		c.Listen = "127.0.0.1:9080"
	}
	if len(c.Secret) < 32 {
		return c, errors.New("DEPLOY_WEBHOOK_SECRET must contain at least 32 bytes")
	}
	if c.Repository == "" || c.Branch == "" || c.Directory == "" || c.Script == "" || c.Environment == "" {
		return c, errors.New("DEPLOY_REPOSITORY, DEPLOY_BRANCH, DEPLOY_DIRECTORY, DEPLOY_SCRIPT and DEPLOY_ENVIRONMENT are required")
	}
	if c.AppName == "" {
		c.AppName = c.Repository
	}
	if strings.HasPrefix(c.Branch, "-") || strings.ContainsAny(c.Branch, " \t\r\n:") {
		return c, errors.New("invalid DEPLOY_BRANCH")
	}
	if !filepath.IsAbs(c.Directory) || !filepath.IsAbs(c.Script) {
		return c, errors.New("DEPLOY_DIRECTORY and DEPLOY_SCRIPT must be absolute paths")
	}

	if value := strings.TrimSpace(getenv("DEPLOY_TIMEOUT")); value != "" {
		d, err := time.ParseDuration(value)
		if err != nil || d <= 0 {
			return c, errors.New("DEPLOY_TIMEOUT must be a positive Go duration")
		}
		c.Timeout = d
	}

	if value := strings.TrimSpace(getenv("DEPLOY_SHUTDOWN_GRACE")); value != "" {
		d, err := time.ParseDuration(value)
		if err != nil || d < 0 {
			return c, errors.New("DEPLOY_SHUTDOWN_GRACE must be a non-negative Go duration")
		}
		c.ShutdownGrace = d
	}

	if value := strings.TrimSpace(getenv("DEPLOY_ALERT_COOLDOWN")); value != "" {
		d, err := time.ParseDuration(value)
		if err != nil || d <= 0 {
			return c, errors.New("DEPLOY_ALERT_COOLDOWN must be a positive Go duration")
		}
		c.AlertCooldown = d
	}

	if value := strings.TrimSpace(getenv("DEPLOY_NOTIFY_SUCCESS")); value != "" {
		b, err := strconv.ParseBool(value)
		if err != nil {
			return c, errors.New("DEPLOY_NOTIFY_SUCCESS must be a boolean (true/false)")
		}
		c.NotifySuccess = b
	}

	if value := strings.TrimSpace(getenv("DEPLOY_CANCEL_IN_PROGRESS")); value != "" {
		b, err := strconv.ParseBool(value)
		if err != nil {
			return c, errors.New("DEPLOY_CANCEL_IN_PROGRESS must be a boolean (true/false)")
		}
		c.CancelInProgress = b
	}

	return c, nil
}

// ParseEnvFile parses a simple KEY=VALUE env file (systemd EnvironmentFile style)
// without mutating process environment variables.
func ParseEnvFile(path string) (map[string]string, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	values := make(map[string]string)
	scanner := bufio.NewScanner(f)
	lineNo := 0
	for scanner.Scan() {
		lineNo++
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if strings.HasPrefix(line, "export ") {
			line = strings.TrimSpace(strings.TrimPrefix(line, "export "))
		}
		key, rawVal, ok := strings.Cut(line, "=")
		if !ok {
			return nil, fmt.Errorf("%s:%d: invalid entry (missing '=')", path, lineNo)
		}
		key = strings.TrimSpace(key)
		if key == "" {
			return nil, fmt.Errorf("%s:%d: empty variable name", path, lineNo)
		}
		val := strings.TrimSpace(rawVal)
		if len(val) >= 2 {
			if (val[0] == '"' && val[len(val)-1] == '"') || (val[0] == '\'' && val[len(val)-1] == '\'') {
				val = val[1 : len(val)-1]
			}
		}
		values[key] = val
	}
	if err := scanner.Err(); err != nil {
		return nil, err
	}
	return values, nil
}

// LookupWithFile returns an env lookup function that checks envFile first
// (when non-empty) and falls back to os.Getenv.
func LookupWithFile(envFile string) (func(string) string, error) {
	if envFile == "" {
		return os.Getenv, nil
	}
	fileValues, err := ParseEnvFile(envFile)
	if err != nil {
		return nil, err
	}
	return func(key string) string {
		if v, ok := fileValues[key]; ok {
			return v
		}
		return os.Getenv(key)
	}, nil
}
