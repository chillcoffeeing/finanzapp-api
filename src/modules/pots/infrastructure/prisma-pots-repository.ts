import type { Prisma, PrismaClient } from '@prisma/client';
import Decimal from 'decimal.js';
import type { CreateInput, IPotsRepository, PotDTO, UpdateInput } from '../domain/pot-types.js';
import { decimalToString } from '../../../shared/utils/money.js';

const toDTO = (p: Prisma.PotGetPayload<object>): PotDTO => ({
  id: p.id,
  name: p.name,
  target: decimalToString(p.target),
  total: decimalToString(p.total),
  themeColor: p.themeColor,
});

export class PrismaPotsRepository implements IPotsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(userId: string): Promise<PotDTO[]> {
    const rows = await this.prisma.pot.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
    return rows.map(toDTO);
  }

  async findById(id: string, userId: string): Promise<PotDTO | null> {
    const p = await this.prisma.pot.findFirst({ where: { id, userId } });
    return p ? toDTO(p) : null;
  }

  async create(input: CreateInput): Promise<PotDTO> {
    const p = await this.prisma.pot.create({
      data: {
        userId: input.userId,
        name: input.name,
        target: input.target,
        themeColor: input.themeColor,
      },
    });
    return toDTO(p);
  }

  async update(input: UpdateInput): Promise<PotDTO | null> {
    const existing = await this.prisma.pot.findFirst({ where: { id: input.id, userId: input.userId } });
    if (!existing) return null;
    const p = await this.prisma.pot.update({
      where: { id: input.id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.target ? { target: input.target } : {}),
        ...(input.themeColor ? { themeColor: input.themeColor } : {}),
      },
    });
    return toDTO(p);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const r = await this.prisma.pot.deleteMany({ where: { id, userId } });
    return r.count > 0;
  }

  async adjustTotal(id: string, userId: string, deltaTotal: string): Promise<PotDTO | null> {
    return this.prisma.$transaction(async (tx) => {
      const pot = await tx.pot.findFirst({ where: { id, userId } });
      if (!pot) return null;
      const current = new Decimal(pot.total.toString());
      const next = current.plus(deltaTotal);
      if (next.isNegative()) {
        throw new Error('INSUFFICIENT_POT_BALANCE');
      }
      const updated = await tx.pot.update({
        where: { id },
        data: { total: next.toFixed(2) },
      });
      return toDTO(updated);
    });
  }
}
