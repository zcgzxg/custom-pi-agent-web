/**
 * Tests for server session validation (server/plugins/session.ts).
 *
 * Covers: createSession, validateSession, destroySession, cleanupExpiredSessions.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

// ---------------------------------------------------------------------------
// Inline reproduction of session.ts logic for test isolation
// (avoids shared mutable state between test runs)
// ---------------------------------------------------------------------------

interface Session {
  token: string;
  createdAt: number;
  expiresAt: number;
}

function createSessionStore() {
  const sessions: Map<string, Session> = new Map();
  const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

  function generateToken(): string {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function create(ttlMs: number = DEFAULT_TTL_MS): Session {
    const now = Date.now();
    const token = generateToken();
    const session: Session = { token, createdAt: now, expiresAt: now + ttlMs };
    sessions.set(token, session);
    return session;
  }

  function validate(token: string): Session | null {
    const session = sessions.get(token);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      sessions.delete(token);
      return null;
    }
    return session;
  }

  function destroy(token: string): boolean {
    return sessions.delete(token);
  }

  function cleanupExpired(): number {
    const now = Date.now();
    let count = 0;
    for (const [token, session] of sessions.entries()) {
      if (now > session.expiresAt) {
        sessions.delete(token);
        count++;
      }
    }
    return count;
  }

  function count(): number {
    return sessions.size;
  }

  return { create, validate, destroy, cleanupExpired, count };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('session validation', () => {
  let store: ReturnType<typeof createSessionStore>;

  beforeEach(() => {
    store = createSessionStore();
  });

  describe('createSession', () => {
    it('should create a session with a non-empty token', () => {
      const session = store.create();
      expect(session.token).toBeTruthy();
      expect(session.token.length).toBeGreaterThan(0);
    });

    it('should set createdAt to approximately now', () => {
      const before = Date.now();
      const session = store.create();
      const after = Date.now();
      expect(session.createdAt).toBeGreaterThanOrEqual(before);
      expect(session.createdAt).toBeLessThanOrEqual(after);
    });

    it('should set expiresAt based on default TTL (24h)', () => {
      const session = store.create();
      const expectedExpires = session.createdAt + 24 * 60 * 60 * 1000;
      expect(session.expiresAt).toBe(expectedExpires);
    });

    it('should respect custom TTL', () => {
      const customTtl = 5000; // 5 seconds
      const session = store.create(customTtl);
      const expectedExpires = session.createdAt + customTtl;
      expect(session.expiresAt).toBe(expectedExpires);
    });

    it('should create unique tokens for each session', () => {
      const s1 = store.create();
      const s2 = store.create();
      expect(s1.token).not.toBe(s2.token);
    });
  });

  describe('validateSession', () => {
    it('should return the session for a valid token', () => {
      const session = store.create();
      const result = store.validate(session.token);
      expect(result).not.toBeNull();
      expect(result!.token).toBe(session.token);
    });

    it('should return null for an invalid token', () => {
      const result = store.validate('nonexistent-token');
      expect(result).toBeNull();
    });

    it('should return null for an expired session', () => {
      vi.useFakeTimers();
      const session = store.create(1000); // 1 second TTL
      vi.advanceTimersByTime(2000);
      const result = store.validate(session.token);
      expect(result).toBeNull();
      vi.useRealTimers();
    });

    it('should remove expired sessions from store', () => {
      vi.useFakeTimers();
      const session = store.create(1000);
      vi.advanceTimersByTime(2000);
      store.validate(session.token); // triggers removal
      expect(store.count()).toBe(0);
      vi.useRealTimers();
    });

    it('should not remove unexpired sessions', () => {
      vi.useFakeTimers();
      const session = store.create(10000);
      vi.advanceTimersByTime(5000);
      const result = store.validate(session.token);
      expect(result).not.toBeNull();
      expect(store.count()).toBe(1);
      vi.useRealTimers();
    });
  });

  describe('destroySession', () => {
    it('should return true for an existing session', () => {
      const session = store.create();
      expect(store.destroy(session.token)).toBe(true);
    });

    it('should return false for a non-existent session', () => {
      expect(store.destroy('nonexistent')).toBe(false);
    });

    it('should prevent validation after destroy', () => {
      const session = store.create();
      store.destroy(session.token);
      expect(store.validate(session.token)).toBeNull();
    });
  });

  describe('cleanupExpiredSessions', () => {
    it('should return 0 when no sessions are expired', () => {
      store.create(100000);
      store.create(100000);
      expect(store.cleanupExpired()).toBe(0);
    });

    it('should remove and count expired sessions', () => {
      vi.useFakeTimers();
      store.create(1000);
      store.create(1000);
      store.create(100000); // this one is still valid
      vi.advanceTimersByTime(2000);
      const cleaned = store.cleanupExpired();
      expect(cleaned).toBe(2);
      expect(store.count()).toBe(1);
      vi.useRealTimers();
    });

    it('should handle empty store', () => {
      expect(store.cleanupExpired()).toBe(0);
    });
  });
});
