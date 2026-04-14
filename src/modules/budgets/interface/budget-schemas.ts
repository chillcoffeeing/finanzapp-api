import { z } from 'zod';

const decimalString = z.string().regex(/^\d+(\.\d{1,2})?$/);
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const CreateBudgetSchema = z.object({
  categoryId: z.string().cuid(),
  maximum: decimalString,
  themeColor: hexColor,
});

export const UpdateBudgetSchema = z.object({
  maximum: decimalString.optional(),
  themeColor: hexColor.optional(),
});

export const IdParamSchema = z.object({ id: z.string().cuid() });
