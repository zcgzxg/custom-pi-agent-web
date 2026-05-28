/**
 * Tests for attachment validation (src/lib/attachments.ts).
 *
 * Covers: validateAttachmentFile, isImageFile, formatFileSize, getFileExtension logic.
 */

import { describe, it, expect } from 'vitest';
import {
  validateAttachmentFile,
  isImageFile,
  formatFileSize,
  MAX_FILE_SIZE,
} from '@/lib/attachments';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeFile(overrides: Partial<File> & { name: string }): File {
  const { name, type = '', size = 0, ...rest } = overrides;
  return {
    name,
    type,
    size,
    lastModified: Date.now(),
    webkitRelativePath: '',
    ...rest,
  } as unknown as File;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('attachment validation', () => {
  describe('validateAttachmentFile', () => {
    describe('happy path', () => {
      it('should accept PNG image', () => {
        const file = makeFile({ name: 'photo.png', type: 'image/png', size: 1024 });
        const result = validateAttachmentFile(file);
        expect(result.valid).toBe(true);
        expect(result.error).toBeUndefined();
      });

      it('should accept JPEG image', () => {
        const file = makeFile({ name: 'photo.jpg', type: 'image/jpeg', size: 1024 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept PDF', () => {
        const file = makeFile({ name: 'doc.pdf', type: 'application/pdf', size: 5000 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept text file', () => {
        const file = makeFile({ name: 'notes.txt', type: 'text/plain', size: 100 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept markdown file', () => {
        const file = makeFile({ name: 'readme.md', type: 'text/markdown', size: 200 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept JSON file', () => {
        const file = makeFile({ name: 'data.json', type: 'application/json', size: 300 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept CSV file', () => {
        const file = makeFile({ name: 'report.csv', type: 'text/csv', size: 400 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });
    });

    describe('fallback to extension when MIME is empty', () => {
      it('should accept PNG by extension when type is empty', () => {
        const file = makeFile({ name: 'photo.png', type: '', size: 1024 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept JPG by extension when type is empty', () => {
        const file = makeFile({ name: 'photo.jpg', type: '', size: 1024 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept PDF by extension when type is empty', () => {
        const file = makeFile({ name: 'doc.pdf', type: '', size: 5000 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });
    });

    describe('file size validation', () => {
      it('should reject file exceeding max size', () => {
        const file = makeFile({
          name: 'huge.png',
          type: 'image/png',
          size: MAX_FILE_SIZE + 1,
        });
        const result = validateAttachmentFile(file);
        expect(result.valid).toBe(false);
        expect(result.error).toContain('超过限制');
      });

      it('should accept file at exact max size', () => {
        const file = makeFile({
          name: 'exact.png',
          type: 'image/png',
          size: MAX_FILE_SIZE,
        });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });

      it('should accept small file', () => {
        const file = makeFile({ name: 'tiny.png', type: 'image/png', size: 100 });
        expect(validateAttachmentFile(file).valid).toBe(true);
      });
    });

    describe('unsupported types', () => {
      it('should reject executable file', () => {
        const file = makeFile({ name: 'program.exe', type: 'application/x-executable', size: 100 });
        const result = validateAttachmentFile(file);
        expect(result.valid).toBe(false);
        expect(result.error).toContain('不支持');
      });

      it('should reject HTML file', () => {
        const file = makeFile({ name: 'page.html', type: 'text/html', size: 100 });
        expect(validateAttachmentFile(file).valid).toBe(false);
      });

      it('should reject unknown extension', () => {
        const file = makeFile({ name: 'data.xyz', type: '', size: 100 });
        expect(validateAttachmentFile(file).valid).toBe(false);
      });

      it('should reject unknown MIME with no extension', () => {
        const file = makeFile({ name: 'unknown', type: 'application/octet-stream', size: 100 });
        expect(validateAttachmentFile(file).valid).toBe(false);
      });
    });
  });

  describe('isImageFile', () => {
    it('should return true for image MIME types', () => {
      expect(isImageFile(makeFile({ name: 'a.png', type: 'image/png' }))).toBe(true);
      expect(isImageFile(makeFile({ name: 'a.jpg', type: 'image/jpeg' }))).toBe(true);
      expect(isImageFile(makeFile({ name: 'a.gif', type: 'image/gif' }))).toBe(true);
      expect(isImageFile(makeFile({ name: 'a.webp', type: 'image/webp' }))).toBe(true);
    });

    it('should return true for image extensions', () => {
      expect(isImageFile(makeFile({ name: 'photo.PNG', type: '' }))).toBe(true);
      expect(isImageFile(makeFile({ name: 'photo.JPEG', type: '' }))).toBe(true);
    });

    it('should return false for non-image files', () => {
      expect(isImageFile(makeFile({ name: 'doc.pdf', type: 'application/pdf' }))).toBe(false);
      expect(isImageFile(makeFile({ name: 'notes.txt', type: 'text/plain' }))).toBe(false);
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(512)).toBe('512 B');
    });

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1.0 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });

    it('should format megabytes', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1.0 MB');
      expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB');
    });

    it('should handle large files', () => {
      expect(formatFileSize(10 * 1024 * 1024)).toBe('10.0 MB');
    });
  });
});
