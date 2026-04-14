import { z } from 'zod';

const decimalString = z.string().regex(/^\d+(\.\d{1,2})?$/);
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const CreatePotSchema = z.object({
  name: z.string().min(1).max(80),
  target: decimalString,
  themeColor: hexColor,
});

export const UpdatePotSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  target: decimalString.optional(),
  themeColor: hexColor.optional(),
});

export const AmountSchema = z.object({ amount: decimalString });
export const IdParamSchema = z.object({ id: z.string().cuid() });
