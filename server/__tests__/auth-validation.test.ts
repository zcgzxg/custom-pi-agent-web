/**
 * Tests for server auth plugin — credential validation logic extracted
 * from server/plugins/auth.ts and tested here in isolation.
 *
 * The plugin decodes Basic Auth from `Authorization` headers and compares
 * against configured BASIC_AUTH_USER / BASIC_AUTH_PASSWORD.
 */

import { describe, it, expect } from 'vitest';

// ---------------------------------------------------------------------------
// Helpers — reproduce the core validation logic from auth.ts
// ---------------------------------------------------------------------------

/**
 * Extract and validate credentials from an Authorization header.
 * Returns the decoded user on success, or throws an error message on failure.
 */
function parseBasicAuth(
  authHeader: string | undefined,
  expectedUser: string,
  expectedPassword: string,
): string {
  if (!authHeader) {
    throw new Error('Missing Authorization header');
  }

  if (!authHeader.startsWith('Basic ')) {
    throw new Error('Invalid Authorization header format. Expected Basic auth.');
  }

  const base64Credentials = authHeader.slice('Basic '.length);
  let credentials: string;
  try {
    credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
  } catch {
    throw new Error('Invalid credentials encoding');
  }

  const separatorIndex = credentials.indexOf(':');
  if (separatorIndex === -1) {
    throw new Error('Invalid credentials format');
  }

  const user = credentials.slice(0, separatorIndex);
  const password = credentials.slice(separatorIndex + 1);

  if (user !== expectedUser || password !== expectedPassword) {
    throw new Error('Invalid username or password');
  }

  return user;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('auth validation', () => {
  const VALID_USER = 'admin';
  const VALID_PASSWORD = 'secret123';

  function makeHeader(user: string, password: string): string {
    return `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;
  }

  describe('happy path', () => {
    it('should accept valid credentials', () => {
      const header = makeHeader(VALID_USER, VALID_PASSWORD);
      const result = parseBasicAuth(header, VALID_USER, VALID_PASSWORD);
      expect(result).toBe(VALID_USER);
    });

    it('should accept passwords containing colons', () => {
      const pwWithColon = 'secret:with:colons';
      const header = makeHeader(VALID_USER, pwWithColon);
      const result = parseBasicAuth(header, VALID_USER, pwWithColon);
      expect(result).toBe(VALID_USER);
    });

    it('should accept empty username if configured', () => {
      const header = makeHeader('', 'password');
      const result = parseBasicAuth(header, '', 'password');
      expect(result).toBe('');
    });
  });

  describe('missing header', () => {
    it('should reject undefined header', () => {
      expect(() => parseBasicAuth(undefined, VALID_USER, VALID_PASSWORD)).toThrow(
        'Missing Authorization header',
      );
    });

    it('should reject empty string header', () => {
      expect(() => parseBasicAuth('', VALID_USER, VALID_PASSWORD)).toThrow(
        'Missing Authorization header',
      );
    });
  });

  describe('invalid format', () => {
    it('should reject non-Basic scheme (Bearer)', () => {
      expect(() =>
        parseBasicAuth('Bearer token123', VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid Authorization header format. Expected Basic auth.');
    });

    it('should reject non-Basic scheme (Digest)', () => {
      expect(() =>
        parseBasicAuth('Digest abc', VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid Authorization header format. Expected Basic auth.');
    });

    it('should reject lowercase basic', () => {
      const header = makeHeader(VALID_USER, VALID_PASSWORD);
      expect(() =>
        parseBasicAuth(header.replace('Basic', 'basic'), VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid Authorization header format. Expected Basic auth.');
    });
  });

  describe('invalid base64', () => {
    it('should reject malformed base64', () => {
      // Not valid base64 — Buffer won't throw but the decoded string won't contain ':'
      expect(() =>
        parseBasicAuth('Basic not-valid-base64!!!', VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid credentials format');
    });
  });

  describe('missing separator', () => {
    it('should reject credentials without colon', () => {
      const bad = Buffer.from('nocolon').toString('base64');
      expect(() =>
        parseBasicAuth(`Basic ${bad}`, VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid credentials format');
    });
  });

  describe('wrong credentials', () => {
    it('should reject wrong password', () => {
      const header = makeHeader(VALID_USER, 'wrong');
      expect(() =>
        parseBasicAuth(header, VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid username or password');
    });

    it('should reject wrong username', () => {
      const header = makeHeader('wrong', VALID_PASSWORD);
      expect(() =>
        parseBasicAuth(header, VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid username or password');
    });

    it('should reject both wrong', () => {
      const header = makeHeader('wrong', 'wrong');
      expect(() =>
        parseBasicAuth(header, VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid username or password');
    });

    it('should be case-sensitive', () => {
      const header = makeHeader('Admin', VALID_PASSWORD);
      expect(() =>
        parseBasicAuth(header, VALID_USER, VALID_PASSWORD),
      ).toThrow('Invalid username or password');
    });
  });

  describe('unicode and special characters', () => {
    it('should handle unicode in password', () => {
      const unicodePw = '密码123🔑';
      const header = makeHeader(VALID_USER, unicodePw);
      const result = parseBasicAuth(header, VALID_USER, unicodePw);
      expect(result).toBe(VALID_USER);
    });

    it('should handle long credentials', () => {
      const longPw = 'a'.repeat(500);
      const header = makeHeader(VALID_USER, longPw);
      const result = parseBasicAuth(header, VALID_USER, longPw);
      expect(result).toBe(VALID_USER);
    });
  });
});
