export interface PotDTO {
  id: string;
  name: string;
  target: string;
  total: string;
  themeColor: string;
}

export interface CreateInput {
  userId: string;
  name: string;
  target: string;
  themeColor: string;
}

export interface UpdateInput {
  id: string;
  userId: string;
  name?: string;
  target?: string;
  themeColor?: string;
}

export interface IPotsRepository {
  list(userId: string): Promise<PotDTO[]>;
  findById(id: string, userId: string): Promise<PotDTO | null>;
  create(input: CreateInput): Promise<PotDTO>;
  update(input: UpdateInput): Promise<PotDTO | null>;
  delete(id: string, userId: string): Promise<boolean>;
  adjustTotal(id: string, userId: string, deltaTotal: string): Promise<PotDTO | null>;
}
