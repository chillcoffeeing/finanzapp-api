export interface BudgetDTO {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  maximum: string;
  spent: string;
  remaining: string;
  themeColor: string;
}

export interface CreateInput {
  userId: string;
  categoryId: string;
  maximum: string;
  themeColor: string;
}

export interface UpdateInput {
  id: string;
  userId: string;
  maximum?: string;
  themeColor?: string;
}

export interface IBudgetsRepository {
  listWithSpent(userId: string): Promise<BudgetDTO[]>;
  create(input: CreateInput): Promise<BudgetDTO>;
  update(input: UpdateInput): Promise<BudgetDTO | null>;
  delete(id: string, userId: string): Promise<boolean>;
}
