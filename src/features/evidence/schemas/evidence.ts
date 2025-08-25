import { z } from 'zod';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];

export const fileSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: `File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
    })
    .refine((file) => ALLOWED_TYPES.includes(file.type), {
      message: `File type must be one of: ${ALLOWED_TYPES.join(', ')}`,
    }),
});

export const metadataSchema = z.object({
  title: z.string().max(120, 'Title cannot exceed 120 characters').optional(),
  tag: z.string().max(40, 'Tag cannot exceed 40 characters').optional(),
  note: z.string().max(2000, 'Note cannot exceed 2000 characters').optional(),
});

export const verifySchema = z.object({
  input: z
    .string()
    .min(1, 'Please enter an ID or hash')
    .refine(
      (value) => value.length === 64 || value.length >= 8,
      'Please enter a valid hash (64 characters) or ID (minimum 8 characters)'
    ),
});

export type FileFormData = z.infer<typeof fileSchema>;
export type MetadataFormData = z.infer<typeof metadataSchema>;
export type VerifyFormData = z.infer<typeof verifySchema>;