import type { Prisma, PrismaClient } from '@prisma/client';
import type {
  CreateInput,
  ITransactionsRepository,
  ListFilters,
  ListResult,
  TransactionDTO,
} from '../domain/transaction-types.js';
import { decimalToString } from '../../../shared/utils/money.js';

type WithCategory = Prisma.TransactionGetPayload<{ include: { category: true } }>;

const toDTO = (t: WithCategory): TransactionDTO => ({
  id: t.id,
  categoryId: t.categoryId,
  categoryName: t.category.name,
  categorySlug: t.category.slug,
  counterparty: t.counterparty,
  description: t.description,
  avatarUrl: t.avatarUrl,
  amount: decimalToString(t.amount),
  date: t.date.toISOString(),
  isRecurring: t.isRecurring,
});

export class PrismaTransactionsRepository implements ITransactionsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(filters: ListFilters): Promise<ListResult> {
    const where: Prisma.TransactionWhereInput = {
      userId: filters.userId,
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.q
        ? {
            OR: [
              { counterparty: { contains: filters.q, mode: 'insensitive' } },
              { description: { contains: filters.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.TransactionOrderByWithRelationInput = (() => {
      switch (filters.sort) {
        case 'date-asc': return { date: 'asc' };
        case 'amount-desc': return { amount: 'desc' };
        case 'amount-asc': return { amount: 'asc' };
        case 'name-asc': return { counterparty: 'asc' };
        case 'name-desc': return { counterparty: 'desc' };
        case 'date-desc':
        default: return { date: 'desc' };
      }
    })();

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.transaction.count({ where }),
      this.prisma.transaction.findMany({
        where,
        orderBy,
        include: { category: true },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
    ]);

    return {
      items: rows.map(toDTO),
      total,
      page: filters.page,
      pageSize: filters.pageSize,
    };
  }

  async findById(id: string, userId: string): Promise<TransactionDTO | null> {
    const t = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });
    return t ? toDTO(t) : null;
  }

  async create(input: CreateInput): Promise<TransactionDTO> {
    const t = await this.prisma.transaction.create({
      data: {
        userId: input.userId,
        categoryId: input.categoryId,
        counterparty: input.counterparty,
        description: input.description,
        amount: input.amount,
        date: input.date,
        avatarUrl: input.avatarUrl ?? null,
        isRecurring: input.isRecurring ?? false,
      },
      include: { category: true },
    });
    return toDTO(t);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const r = await this.prisma.transaction.deleteMany({ where: { id, userId } });
    return r.count > 0;
  }
}
