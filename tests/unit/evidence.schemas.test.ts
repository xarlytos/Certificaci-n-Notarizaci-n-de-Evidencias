import { describe, test, expect } from 'vitest';
import { fileSchema, metadataSchema, verifySchema } from '@/features/evidence/schemas/evidence';

describe('Evidence Schemas', () => {
  describe('fileSchema', () => {
    test('should accept valid PDF file', () => {
      const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      Object.defineProperty(file, 'size', { value: 1024 * 1024 }); // 1MB
      
      const result = fileSchema.safeParse({ file });
      expect(result.success).toBe(true);
    });

    test('should reject file too large', () => {
      const file = new File(['content'], 'large.pdf', { type: 'application/pdf' });
      Object.defineProperty(file, 'size', { value: 25 * 1024 * 1024 }); // 25MB
      
      const result = fileSchema.safeParse({ file });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('less than 20MB');
      }
    });

    test('should reject invalid file type', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      Object.defineProperty(file, 'size', { value: 1024 });
      
      const result = fileSchema.safeParse({ file });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('File type must be one of');
      }
    });
  });

  describe('metadataSchema', () => {
    test('should accept valid metadata', () => {
      const metadata = {
        title: 'Test Document',
        tag: 'legal',
        note: 'Important document',
      };
      
      const result = metadataSchema.safeParse(metadata);
      expect(result.success).toBe(true);
    });

    test('should accept empty metadata', () => {
      const metadata = {};
      
      const result = metadataSchema.safeParse(metadata);
      expect(result.success).toBe(true);
    });

    test('should reject title too long', () => {
      const metadata = {
        title: 'a'.repeat(121),
      };
      
      const result = metadataSchema.safeParse(metadata);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('cannot exceed 120 characters');
      }
    });

    test('should reject tag too long', () => {
      const metadata = {
        tag: 'a'.repeat(41),
      };
      
      const result = metadataSchema.safeParse(metadata);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('cannot exceed 40 characters');
      }
    });

    test('should reject note too long', () => {
      const metadata = {
        note: 'a'.repeat(2001),
      };
      
      const result = metadataSchema.safeParse(metadata);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('cannot exceed 2000 characters');
      }
    });
  });

  describe('verifySchema', () => {
    test('should accept valid hash', () => {
      const hash = 'a'.repeat(64);
      
      const result = verifySchema.safeParse({ input: hash });
      expect(result.success).toBe(true);
    });

    test('should accept valid ID', () => {
      const id = 'valid-id-12345';
      
      const result = verifySchema.safeParse({ input: id });
      expect(result.success).toBe(true);
    });

    test('should reject empty input', () => {
      const result = verifySchema.safeParse({ input: '' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Please enter an ID or hash');
      }
    });

    test('should reject too short input', () => {
      const result = verifySchema.safeParse({ input: 'short' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Please enter a valid hash');
      }
    });
  });
});