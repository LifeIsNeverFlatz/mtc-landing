package webhook

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"time"

	"deployd/internal/config"
	"deployd/internal/queue"
)

var commitPattern = regexp.MustCompile(`^[0-9a-f]{40}$`)

// DeliveryCache tracks recently processed X-GitHub-Delivery IDs within a TTL
// to ignore duplicate deliveries or exact replays.
type DeliveryCache struct {
	mu      sync.Mutex
	ttl     time.Duration
	maxSize int
	now     func() time.Time
	entries map[string]time.Time
}

func NewDeliveryCache(ttl time.Duration, maxSize int) *DeliveryCache {
	if ttl <= 0 {
		ttl = 15 * time.Minute
	}
	if maxSize <= 0 {
		maxSize = 512
	}
	return &DeliveryCache{
		ttl:     ttl,
		maxSize: maxSize,
		now:     time.Now,
		entries: make(map[string]time.Time),
	}
}

func (c *DeliveryCache) Seen(deliveryID string) bool {
	if c == nil || deliveryID == "" {
		return false
	}
	now := c.now()
	c.mu.Lock()
	defer c.mu.Unlock()

	if seenAt, ok := c.entries[deliveryID]; ok {
		if now.Sub(seenAt) < c.ttl {
			return true
		}
		delete(c.entries, deliveryID)
	}
	return false
}

// Record stores deliveryID with the current timestamp and prunes expired or
// oldest entries when at capacity.
func (c *DeliveryCache) Record(deliveryID string) {
	if c == nil || deliveryID == "" {
		return
	}
	now := c.now()
	c.mu.Lock()
	defer c.mu.Unlock()

	for id, seenAt := range c.entries {
		if now.Sub(seenAt) >= c.ttl {
			delete(c.entries, id)
		}
	}
	if len(c.entries) >= c.maxSize {
		var oldestID string
		var oldestTime time.Time
		for id, seenAt := range c.entries {
			if oldestID == "" || seenAt.Before(oldestTime) {
				oldestID = id
				oldestTime = seenAt
			}
		}
		if oldestID != "" {
			delete(c.entries, oldestID)
		}
	}
	c.entries[deliveryID] = now
}

// Forget removes deliveryID so a failed or cancelled webhook can be redelivered immediately.
func (c *DeliveryCache) Forget(deliveryID string) {
	if c == nil || deliveryID == "" {
		return
	}
	c.mu.Lock()
	delete(c.entries, deliveryID)
	c.mu.Unlock()
}

// NewHandler builds the HTTP handler serving /healthz and /webhook.
func NewHandler(c config.Config, q *queue.Queue, deliveries *DeliveryCache) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/healthz":
			if r.Method != http.MethodGet && r.Method != http.MethodHead {
				w.Header().Set("Allow", "GET, HEAD")
				http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
				return
			}
			w.Header().Set("Content-Type", "text/plain; charset=utf-8")
			w.WriteHeader(http.StatusOK)
			if r.Method == http.MethodGet {
				_, _ = io.WriteString(w, "ok\n")
			}
			return
		case "/webhook":
		default:
			http.NotFound(w, r)
			return
		}

		if r.Method != http.MethodPost {
			w.Header().Set("Allow", "POST")
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}

		body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
		if err != nil {
			http.Error(w, "invalid request body", http.StatusBadRequest)
			return
		}

		sig := r.Header.Get("X-Hub-Signature-256")
		decoded, err := hex.DecodeString(strings.TrimPrefix(sig, "sha256="))
		mac := hmac.New(sha256.New, []byte(c.Secret))
		_, _ = mac.Write(body)
		if !strings.HasPrefix(sig, "sha256=") || err != nil || subtle.ConstantTimeCompare(decoded, mac.Sum(nil)) != 1 {
			http.Error(w, "invalid signature", http.StatusUnauthorized)
			return
		}

		deliveryID := strings.TrimSpace(r.Header.Get("X-GitHub-Delivery"))
		if deliveries.Seen(deliveryID) {
			log.Printf("ignoring duplicate webhook delivery=%s app=%q repository=%s", deliveryID, c.AppName, c.Repository)
			w.WriteHeader(http.StatusNoContent)
			return
		}

		eventType := r.Header.Get("X-GitHub-Event")
		if eventType == "ping" {
			deliveries.Record(deliveryID)
			log.Printf("received github ping delivery=%s app=%q repository=%s", deliveryID, c.AppName, c.Repository)
			w.Header().Set("Content-Type", "text/plain; charset=utf-8")
			w.WriteHeader(http.StatusOK)
			_, _ = io.WriteString(w, "pong\n")
			return
		}
		if eventType != "push" {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		var event struct {
			Ref        string `json:"ref"`
			After      string `json:"after"`
			Deleted    bool   `json:"deleted"`
			Repository struct {
				FullName string `json:"full_name"`
			} `json:"repository"`
		}
		if json.Unmarshal(body, &event) != nil {
			http.Error(w, "invalid JSON", http.StatusBadRequest)
			return
		}
		if event.Repository.FullName != c.Repository || event.Ref != "refs/heads/"+c.Branch || event.Deleted {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		if !commitPattern.MatchString(event.After) || event.After == strings.Repeat("0", 40) {
			http.Error(w, "invalid commit", http.StatusBadRequest)
			return
		}

		replaced, ok := q.Enqueue(queue.Job{Commit: event.After, DeliveryID: deliveryID})
		if !ok {
			http.Error(w, "server shutting down; redeliver webhook", http.StatusServiceUnavailable)
			return
		}
		deliveries.Record(deliveryID)

		if replaced != "" {
			log.Printf("coalesced deployment app=%q repository=%s branch=%s environment=%s commit=%s replaced=%s delivery=%s",
				c.AppName, c.Repository, c.Branch, c.Environment, event.After, replaced, deliveryID)
		} else {
			log.Printf("accepted deployment app=%q repository=%s branch=%s environment=%s commit=%s delivery=%s",
				c.AppName, c.Repository, c.Branch, c.Environment, event.After, deliveryID)
		}
		w.WriteHeader(http.StatusAccepted)
	})
}
