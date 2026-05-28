/**
 * Tests for SafeHTML component sanitization.
 *
 * Tests the core sanitization logic (escapeHTML and DOMPurify) without
 * needing full React rendering, keeping tests fast and focused.
 */

import { describe, it, expect } from 'vitest';

// ---------------------------------------------------------------------------
// Inline reproduction of SafeHTML sanitization logic for testing
// (tests the pure functions, not the React component rendering)
// ---------------------------------------------------------------------------

const escapeHTML = (html: string): string => {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
};

// For DOMPurify testing we use the actual library since jsdom provides DOM
import DOMPurify from 'dompurify';

const DEFAULT_PURIFY_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
    'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'code', 'pre',
    'span', 'div', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
  ],
  ALLOWED_ATTR: ['href', 'title', 'target', 'class', 'id'],
  ALLOW_DATA_ATTR: false,
  SANITIZE_DOM: true,
};

function sanitizeHTML(html: string, allowHTML: boolean = false): string {
  if (!html) return '';

  if (!allowHTML) {
    return escapeHTML(html);
  }

  try {
    return DOMPurify.sanitize(html, DEFAULT_PURIFY_CONFIG);
  } catch (error) {
    console.error('HTML sanitization failed:', error);
    return escapeHTML(html);
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('safe HTML sanitization', () => {
  describe('escapeHTML', () => {
    it('should escape < and > characters', () => {
      expect(escapeHTML('<script>alert(1)</script>')).toBe(
        '&lt;script&gt;alert(1)&lt;/script&gt;',
      );
    });

    it('should escape & character', () => {
      expect(escapeHTML('Tom & Jerry')).toBe('Tom &amp; Jerry');
    });

    it('should escape double quotes', () => {
      expect(escapeHTML('say "hello"')).toBe('say &quot;hello&quot;');
    });

    it('should escape single quotes', () => {
      expect(escapeHTML("it's")).toBe('it&#x27;s');
    });

    it('should escape all dangerous characters together', () => {
      expect(escapeHTML('<div class="test">&\'</div>')).toBe(
        '&lt;div class=&quot;test&quot;&gt;&amp;&#x27;&lt;/div&gt;',
      );
    });

    it('should handle empty string', () => {
      expect(escapeHTML('')).toBe('');
    });

    it('should handle plain text without escaping', () => {
      expect(escapeHTML('Hello World')).toBe('Hello World');
    });

    it('should handle multiple lines', () => {
      expect(escapeHTML('line1\nline2')).toBe('line1\nline2');
    });
  });

  describe('DOMPurify sanitization', () => {
    it('should strip script tags', () => {
      const result = sanitizeHTML('<script>alert("xss")</script><p>Safe</p>', true);
      expect(result).not.toContain('<script');
      expect(result).toContain('<p>Safe</p>');
    });

    it('should strip event handlers', () => {
      const result = sanitizeHTML('<img src="x" onerror="alert(1)">', true);
      expect(result).not.toContain('onerror');
    });

    it('should strip javascript: URLs', () => {
      const result = sanitizeHTML('<a href="javascript:alert(1)">click</a>', true);
      expect(result).not.toContain('javascript:');
    });

    it('should allow safe tags', () => {
      const result = sanitizeHTML('<p>Hello <strong>world</strong></p>', true);
      expect(result).toContain('<p>');
      expect(result).toContain('<strong>world</strong>');
    });

    it('should allow links with safe attributes', () => {
      const result = sanitizeHTML(
        '<a href="https://example.com" title="Example" target="_blank">link</a>',
        true,
      );
      expect(result).toContain('href="https://example.com"');
      expect(result).toContain('target="_blank"');
    });

    it('should strip data attributes', () => {
      const result = sanitizeHTML('<div data-evil="payload">text</div>', true);
      expect(result).not.toContain('data-evil');
    });

    it('should strip style tags', () => {
      const result = sanitizeHTML('<style>body{display:none}</style><p>text</p>', true);
      expect(result).not.toContain('<style>');
    });

    it('should strip iframe tags', () => {
      const result = sanitizeHTML('<iframe src="evil.com"></iframe>', true);
      expect(result).not.toContain('iframe');
    });

    it('should strip form elements', () => {
      const result = sanitizeHTML('<form action="/steal"><input type="text"></form>', true);
      expect(result).not.toContain('<form');
      expect(result).not.toContain('<input');
    });

    it('should handle nested malicious markup', () => {
      const result = sanitizeHTML(
        '<div><script><img src=x onerror=alert(1)></script></div>',
        true,
      );
      expect(result).not.toContain('<script');
      expect(result).not.toContain('onerror');
    });

    it('should handle SVG-based XSS', () => {
      const result = sanitizeHTML(
        '<svg><script>alert(1)</script></svg>',
        true,
      );
      expect(result).not.toContain('<script');
    });

    it('should handle empty string', () => {
      expect(sanitizeHTML('', true)).toBe('');
      expect(sanitizeHTML('', false)).toBe('');
    });

    it('should handle null/undefined as empty', () => {
      expect(sanitizeHTML(null as unknown as string, true)).toBe('');
      expect(sanitizeHTML(undefined as unknown as string, true)).toBe('');
    });
  });

  describe('mode switching', () => {
    it('should escape when allowHTML is false (default)', () => {
      const result = sanitizeHTML('<strong>bold</strong>');
      expect(result).toBe('&lt;strong&gt;bold&lt;/strong&gt;');
    });

    it('should sanitize when allowHTML is true', () => {
      const result = sanitizeHTML('<strong>bold</strong>', true);
      expect(result).toContain('<strong>');
    });

    it('should escape script tags when allowHTML is true', () => {
      const result = sanitizeHTML('<script>alert(1)</script>', true);
      expect(result).not.toContain('<script');
    });
  });

  describe('edge cases', () => {
    it('should handle very long HTML strings', () => {
      const long = '<p>' + 'a'.repeat(10000) + '</p>';
      const result = sanitizeHTML(long, true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle HTML entities in input', () => {
      const result = sanitizeHTML('&lt;script&gt;', true);
      // DOMPurify should decode and then sanitize
      expect(result).not.toContain('<script>');
    });

    it('should handle malformed HTML', () => {
      const result = sanitizeHTML('<div><p>unclosed', true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle special unicode characters', () => {
      const result = sanitizeHTML('<p>Hello 🌍 <strong>世界</strong></p>', true);
      expect(result).toContain('🌍');
      expect(result).toContain('世界');
    });
  });
});
