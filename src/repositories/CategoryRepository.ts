import { BaseRepository } from './BaseRepository';

export class CategoryRepository extends BaseRepository<any> {
  async findAllActive(): Promise<any[]> {
    return this.findAll({ isActive: true }, { order: [['name', 'ASC']] });
  }
}

module.exports = CategoryRepository;
