import { z } from "zod";

export const categoryCreateSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(240).optional(),
});

export const categoryUpdateSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(240).optional().nullable(),
});
