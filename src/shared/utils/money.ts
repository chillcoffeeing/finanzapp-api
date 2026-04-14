import Decimal from 'decimal.js';
import type { Prisma } from '@prisma/client';

export const toDecimal = (v: string | number | Prisma.Decimal | Decimal): Decimal =>
  new Decimal(v.toString());

export const decimalToString = (v: Prisma.Decimal | Decimal | string | number): string =>
  new Decimal(v.toString()).toFixed(2);
