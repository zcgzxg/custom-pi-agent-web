/**
 * Tests for adapter error normalization (MockPiAdapter.normalizeError).
 *
 * Covers all branches of the error mapping logic:
 * AppError passthrough, Error instances, AbortError, strings, and unknown values.
 */

import { describe, it, expect } from 'vitest';

// ---------------------------------------------------------------------------
// Reproduce the normalizeError logic from MockPiAdapter for testing
// ---------------------------------------------------------------------------

interface AppError {
  code: string;
  message: string;
  original?: unknown;
}

const ERROR_CODES = {
  SESSION_NOT_FOUND: 'SESSION_NOT_FOUND',
  MODEL_NOT_FOUND: 'MODEL_NOT_FOUND',
  RUN_ALREADY_ACTIVE: 'RUN_ALREADY_ACTIVE',
  INVALID_INPUT: 'INVALID_INPUT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  ABORTED: 'ABORTED',
} as const;

function appError(code: string, message: string, original?: unknown): AppError {
  return { code, message, original };
}

function normalizeError(error: unknown): AppError {
  // Already an AppError — pass through
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    return error as AppError;
  }

  // Error instance
  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return appError(ERROR_CODES.ABORTED, '操作已被用户中止');
    }
    return appError(ERROR_CODES.INTERNAL_ERROR, error.message, error);
  }

  // String
  if (typeof error === 'string') {
    return appError(ERROR_CODES.INTERNAL_ERROR, error);
  }

  // Unknown
  return appError(ERROR_CODES.INTERNAL_ERROR, '未知错误', error);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('adapter error mapping', () => {
  describe('AppError passthrough', () => {
    it('should return AppError unchanged', () => {
      const original = appError(ERROR_CODES.SESSION_NOT_FOUND, '会话不存在');
      const result = normalizeError(original);
      expect(result).toBe(original);
      expect(result.code).toBe('SESSION_NOT_FOUND');
      expect(result.message).toBe('会话不存在');
    });

    it('should preserve original reference on AppError', () => {
      const err = appError(
        ERROR_CODES.INTERNAL_ERROR,
        'Something broke',
        new Error('nested'),
      );
      const result = normalizeError(err);
      expect(result.original).toBeInstanceOf(Error);
    });

    it('should handle AppError with empty message', () => {
      const err = appError(ERROR_CODES.INVALID_INPUT, '');
      const result = normalizeError(err);
      expect(result.code).toBe('INVALID_INPUT');
      expect(result.message).toBe('');
    });
  });

  describe('Error instances', () => {
    it('should map standard Error to INTERNAL_ERROR', () => {
      const err = new Error('Connection refused');
      const result = normalizeError(err);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('Connection refused');
      expect(result.original).toBe(err);
    });

    it('should map AbortError to ABORTED code', () => {
      const err = new Error('The operation was aborted.');
      err.name = 'AbortError';
      const result = normalizeError(err);
      expect(result.code).toBe('ABORTED');
      expect(result.message).toBe('操作已被用户中止');
    });

    it('should distinguish AbortError by name property', () => {
      const err = new Error('some message');
      err.name = 'AbortError';
      const result = normalizeError(err);
      expect(result.code).toBe('ABORTED');
    });

    it('should handle Error with no message', () => {
      const err = new Error('');
      const result = normalizeError(err);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('');
    });
  });

  describe('string errors', () => {
    it('should map string to INTERNAL_ERROR with the string as message', () => {
      const result = normalizeError('Something went wrong');
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('Something went wrong');
    });

    it('should handle empty string', () => {
      const result = normalizeError('');
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('');
    });
  });

  describe('unknown values', () => {
    it('should map null to INTERNAL_ERROR with default message', () => {
      const result = normalizeError(null);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('未知错误');
    });

    it('should map undefined to INTERNAL_ERROR with default message', () => {
      const result = normalizeError(undefined);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('未知错误');
    });

    it('should map number to INTERNAL_ERROR with default message', () => {
      const result = normalizeError(42);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('未知错误');
    });

    it('should map plain object without code/message to INTERNAL_ERROR', () => {
      const obj = { foo: 'bar' };
      const result = normalizeError(obj);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('未知错误');
      expect(result.original).toBe(obj);
    });

    it('should map object with only code (no message) to INTERNAL_ERROR', () => {
      const obj = { code: 'CUSTOM' };
      const result = normalizeError(obj);
      // Has code but no message, so falls through to unknown
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('未知错误');
    });

    it('should map boolean to INTERNAL_ERROR with default message', () => {
      const result = normalizeError(true);
      expect(result.code).toBe('INTERNAL_ERROR');
      expect(result.message).toBe('未知错误');
    });
  });
});
