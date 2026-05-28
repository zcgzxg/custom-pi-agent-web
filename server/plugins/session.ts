/**
 * In-memory session store for authenticated sessions.
 *
 * Provides create, validate, and destroy operations for session tokens.
 * Can be expanded later with Redis or database backing.
 */

export interface Session {
  token: string;
  createdAt: number;
  expiresAt: number;
}

/**
 * In-memory session storage.
 *
 * Maps session tokens to their session records.
 */
const sessions: Map<string, Session> = new Map();

/**
 * Default session duration: 24 hours.
 */
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Generate a random session token.
 */
function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Create a new session and return its token.
 */
export function createSession(ttlMs: number = DEFAULT_TTL_MS): Session {
  const now = Date.now();
  const token = generateToken();
  const session: Session = {
    token,
    createdAt: now,
    expiresAt: now + ttlMs,
  };
  sessions.set(token, session);
  return session;
}

/**
 * Validate a session token. Returns the session if valid and not expired.
 */
export function validateSession(token: string): Session | null {
  const session = sessions.get(token);
  if (!session) {
    return null;
  }
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return session;
}

/**
 * Destroy a session by token. Returns true if session existed.
 */
export function destroySession(token: string): boolean {
  return sessions.delete(token);
}

/**
 * Clean up expired sessions. Should be called periodically.
 */
export function cleanupExpiredSessions(): number {
  const now = Date.now();
  let expiredCount = 0;
  for (const [token, session] of sessions.entries()) {
    if (now > session.expiresAt) {
      sessions.delete(token);
      expiredCount++;
    }
  }
  return expiredCount;
}
