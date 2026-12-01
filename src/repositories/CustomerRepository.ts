import { Op } from 'sequelize';
import { BaseRepository } from './BaseRepository';

export class CustomerRepository extends BaseRepository<any> {
  async findByPhone(phone: string): Promise<any> {
    return this.findOne({
      [Op.or]: [{ mobilePrimary: phone }, { mobileSecondary: phone }, { whatsappNo: phone }]
    });
  }

  async searchCustomers(query: string = ''): Promise<any[]> {
    if (!query) {
      return this.findAll({}, { order: [['fullName', 'ASC']], limit: 50 });
    }
    return this.findAll(
      {
        [Op.or]: [
          { fullName: { [Op.iLike]: `%${query}%` } },
          { mobilePrimary: { [Op.iLike]: `%${query}%` } },
          { mobileSecondary: { [Op.iLike]: `%${query}%` } },
          { billingAddress: { [Op.iLike]: `%${query}%` } }
        ]
      },
      { order: [['fullName', 'ASC']], limit: 50 }
    );
  }
}

module.exports = CustomerRepository;
