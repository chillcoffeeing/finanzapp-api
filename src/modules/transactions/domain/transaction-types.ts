export interface TransactionDTO {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  counterparty: string;
  description: string;
  avatarUrl: string | null;
  amount: string;
  date: string;
  isRecurring: boolean;
}

export interface ListFilters {
  userId: string;
  q?: string;
  categoryId?: string;
  sort: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'name-asc' | 'name-desc';
  page: number;
  pageSize: number;
}

export interface ListResult {
  items: TransactionDTO[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateInput {
  userId: string;
  categoryId: string;
  counterparty: string;
  description: string;
  amount: string;
  date: Date;
  avatarUrl?: string | null;
  isRecurring?: boolean;
}

export interface ITransactionsRepository {
  list(filters: ListFilters): Promise<ListResult>;
  findById(id: string, userId: string): Promise<TransactionDTO | null>;
  create(input: CreateInput): Promise<TransactionDTO>;
  delete(id: string, userId: string): Promise<boolean>;
}
