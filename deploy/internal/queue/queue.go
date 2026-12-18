package queue

import (
	"context"
	"sync"
)

type Job struct {
	Commit     string
	DeliveryID string
}

// Queue keeps at most one pending job and coalesces rapid pushes by
// replacing any unstarted pending commit with the newest push commit.
type Queue struct {
	mu        sync.Mutex
	pending   *Job
	closed    bool
	notify    chan struct{}
	onEnqueue func(Job)
}

// SetOnEnqueue registers a callback invoked after a job is accepted into the queue.
func (q *Queue) SetOnEnqueue(fn func(Job)) {
	q.mu.Lock()
	q.onEnqueue = fn
	q.mu.Unlock()
}

func New() *Queue {
	return &Queue{
		notify: make(chan struct{}, 1),
	}
}

// Enqueue schedules job for execution. If another unstarted job is already
// waiting, it is replaced with job (returned as replacedCommit).
func (q *Queue) Enqueue(job Job) (replacedCommit string, ok bool) {
	q.mu.Lock()
	if q.closed {
		q.mu.Unlock()
		return "", false
	}
	if q.pending != nil {
		replacedCommit = q.pending.Commit
	}
	copied := job
	q.pending = &copied
	cb := q.onEnqueue

	select {
	case q.notify <- struct{}{}:
	default:
	}
	q.mu.Unlock()

	if cb != nil {
		cb(copied)
	}
	return replacedCommit, true
}

// Next waits until a job is available, the queue is closed, or ctx is done.
func (q *Queue) Next(ctx context.Context) (Job, bool) {
	for {
		q.mu.Lock()
		if q.closed {
			q.mu.Unlock()
			return Job{}, false
		}
		if q.pending != nil {
			job := *q.pending
			q.pending = nil
			q.mu.Unlock()
			return job, true
		}
		q.mu.Unlock()

		select {
		case <-ctx.Done():
			return Job{}, false
		case _, ok := <-q.notify:
			if !ok {
				return Job{}, false
			}
		}
	}
}

// Close rejects future Enqueue calls, drops any unstarted pending job, and
// wakes a blocked Next call so the worker exits cleanly.
func (q *Queue) Close() (dropped *Job) {
	q.mu.Lock()
	defer q.mu.Unlock()

	if q.closed {
		return nil
	}
	q.closed = true
	dropped = q.pending
	q.pending = nil
	close(q.notify)
	return dropped
}
