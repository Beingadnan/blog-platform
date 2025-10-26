import { z } from "zod";

export const postCreateSchema = z.object({
  title: z.string()
    .min(3, "Title must be at least 3 characters long")
    .max(200, "Title cannot exceed 200 characters"),
  content: z.string()
    .min(1, "Content is required"),
  imageUrl: z.string()
    .nullable()
    .optional()
    .transform(val => val || null),
  published: z.boolean()
    .optional()
    .default(false),
  categoryIds: z.array(z.number().int().positive())
    .optional()
    .default([]),
});

export const postUpdateSchema = z.object({
  id: z.number().int().positive(),
  title: z.string()
    .min(3, "Title must be at least 3 characters long")
    .max(200, "Title cannot exceed 200 characters")
    .optional(),
  content: z.string()
    .min(1, "Content is required")
    .optional(),
  imageUrl: z.string()
    .nullable()
    .optional()
    .transform(val => val || null),
  published: z.boolean()
    .optional(),
  categoryIds: z.array(z.number().int().positive())
    .optional(),
});

export const postListSchema = z.object({
  q: z.string().optional(),
  categorySlug: z.string().optional(),
  limit: z.number().int().min(1).max(50).default(10),
  cursor: z.number().int().optional(),
});