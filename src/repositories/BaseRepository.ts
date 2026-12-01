import { Model, ModelStatic, FindOptions, Transaction } from 'sequelize';

export interface IPaginationResult<T> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: T[];
}

export class BaseRepository<M extends Model = any> {
  public model: ModelStatic<M>;

  constructor(model: ModelStatic<M>) {
    this.model = model;
  }

  async findById(id: string, options: FindOptions = {}): Promise<M | null> {
    return this.model.findByPk(id, options);
  }

  async findOne(filter: Record<string, any> = {}, options: FindOptions = {}): Promise<M | null> {
    return this.model.findOne({ where: filter as any, ...options });
  }

  async findAll(filter: Record<string, any> = {}, options: FindOptions = {}): Promise<M[]> {
    return this.model.findAll({ where: filter as any, ...options });
  }

  async create(data: any, options: { transaction?: Transaction } = {}): Promise<M> {
    return this.model.create(data, options);
  }

  async update(
    id: string,
    data: any,
    options: { transaction?: Transaction } = {}
  ): Promise<M | null> {
    const record = await this.findById(id, options);
    if (!record) return null;
    return record.update(data, options);
  }

  async delete(id: string, options: { transaction?: Transaction } = {}): Promise<boolean> {
    const record = await this.findById(id, options);
    if (!record) return false;
    await record.destroy(options);
    return true;
  }

  async count(filter: Record<string, any> = {}, options: FindOptions = {}): Promise<number> {
    return this.model.count({ where: filter as any, ...options });
  }

  async paginate(
    filter: Record<string, any> = {},
    page: number = 1,
    limit: number = 20,
    options: FindOptions = {}
  ): Promise<IPaginationResult<M>> {
    const offset = Math.max(0, (page - 1) * limit);
    const { count, rows } = await this.model.findAndCountAll({
      where: filter as any,
      limit,
      offset,
      order: options.order || [['createdAt', 'DESC']],
      ...options
    });
    return {
      total: count,
      page: parseInt(page as any, 10),
      limit: parseInt(limit as any, 10),
      totalPages: Math.ceil(count / limit),
      data: rows
    };
  }

  async withTransaction<T>(callback: (transaction: Transaction) => Promise<T>): Promise<T> {
    return this.model.sequelize!.transaction(callback);
  }
}

(BaseRepository as any).BaseRepository = BaseRepository;
(BaseRepository as any).default = BaseRepository;
module.exports = BaseRepository;
