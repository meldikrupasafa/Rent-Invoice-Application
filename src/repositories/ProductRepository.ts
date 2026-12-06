import { Op } from 'sequelize';
import { BaseRepository } from './BaseRepository';

export class ProductRepository extends BaseRepository<any> {
  async findByShortCode(shortCode: string): Promise<any> {
    return this.findOne({ shortCode });
  }

  async searchProducts(query: string = '', categoryId: string | null = null): Promise<any[]> {
    const filter: any = { isActive: true };
    const cleanQuery = typeof query === 'string' ? query.trim() : '';
    if (cleanQuery) {
      const CategoryModel = this.model.sequelize?.models?.Category;
      let matchingCategoryIds: string[] = [];
      if (CategoryModel) {
        const matchedCategories = await CategoryModel.findAll({
          where: { name: { [Op.iLike]: `%${cleanQuery}%` } },
          attributes: ['id'],
          raw: true
        });
        matchingCategoryIds = matchedCategories.map((c: any) => c.id);
      }

      const orClauses: any[] = [
        { shortCode: { [Op.iLike]: `%${cleanQuery}%` } },
        { title: { [Op.iLike]: `%${cleanQuery}%` } },
        { description: { [Op.iLike]: `%${cleanQuery}%` } }
      ];
      if (matchingCategoryIds.length > 0) {
        orClauses.push({ categoryId: { [Op.in]: matchingCategoryIds } });
      }
      filter[Op.or] = orClauses;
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
