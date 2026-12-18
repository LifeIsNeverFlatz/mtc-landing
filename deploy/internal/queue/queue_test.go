package queue

import (
	"context"
	"testing"
)

func TestQueueCoalesceAndClose(t *testing.T) {
	q := New()
	var seenCommits []string
	q.SetOnEnqueue(func(j Job) {
		seenCommits = append(seenCommits, j.Commit)
	})

	if prev, ok := q.Enqueue(Job{Commit: "aaa", DeliveryID: "1"}); !ok || prev != "" {
		t.Fatalf("first enqueue: prev=%q ok=%v", prev, ok)
	}
	if prev, ok := q.Enqueue(Job{Commit: "bbb", DeliveryID: "2"}); !ok || prev != "aaa" {
		t.Fatalf("second enqueue coalesce: prev=%q ok=%v", prev, ok)
	}
	if len(seenCommits) != 2 || seenCommits[0] != "aaa" || seenCommits[1] != "bbb" {
		t.Fatalf("unexpected onEnqueue calls: %v", seenCommits)
	}

	job, ok := q.Next(context.Background())
	if !ok || job.Commit != "bbb" || job.DeliveryID != "2" {
		t.Fatalf("unexpected job: %+v ok=%v", job, ok)
	}

	q.Enqueue(Job{Commit: "ccc", DeliveryID: "3"})
	dropped := q.Close()
	if dropped == nil || dropped.Commit != "ccc" {
		t.Fatalf("expected dropped job ccc, got %+v", dropped)
	}
	if _, ok := q.Enqueue(Job{Commit: "ddd"}); ok {
		t.Fatal("expected Enqueue on closed queue to return false")
	}
	if _, ok := q.Next(context.Background()); ok {
		t.Fatal("expected Next on closed queue to return false")
	}
}
