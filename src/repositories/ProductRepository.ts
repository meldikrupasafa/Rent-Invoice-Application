import { Op } from 'sequelize';
import { BaseRepository } from './BaseRepository';

export class ProductRepository extends BaseRepository<any> {
  async findByShortCode(shortCode: string): Promise<any> {
    return this.findOne({ shortCode });
  }

  async searchProducts(query: string = '', categoryId: string | null = null): Promise<any[]> {
    const filter: any = { isActive: true };
    if (query) {
      filter[Op.or] = [
        { shortCode: { [Op.iLike]: `%${query}%` } },
        { title: { [Op.iLike]: `%${query}%` } }
      ];
    }
    if (categoryId) {
      filter.categoryId = categoryId;
    }
    return this.findAll(filter, { order: [['shortCode', 'ASC']] });
  }

  async findWithCategory(id: string): Promise<any> {
    return this.findById(id, {
      include: [{ association: 'category' }]
    });
  }
}

module.exports = ProductRepository;
