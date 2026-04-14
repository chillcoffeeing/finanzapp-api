import { z } from 'zod';

export const ListQuerySchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  categoryId: z.string().cuid().optional(),
  sort: z
    .enum(['date-desc', 'date-asc', 'amount-desc', 'amount-asc', 'name-asc', 'name-desc'])
    .default('date-desc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const CreateSchema = z.object({
  categoryId: z.string().cuid(),
  counterparty: z.string().min(1).max(120),
  description: z.string().min(1).max(240),
  amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/, 'Must be a decimal string'),
  date: z.coerce.date(),
  avatarUrl: z.string().url().nullable().optional(),
  isRecurring: z.boolean().optional(),
});

export const IdParamSchema = z.object({ id: z.string().cuid() });
