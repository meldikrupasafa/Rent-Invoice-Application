import { BaseRepository } from './BaseRepository';

export class ReceiptRepository extends BaseRepository<any> {
  async getNextReceiptNumber(series: string = 'RC', transaction?: any): Promise<number> {
    if (transaction && this.model.sequelize?.getDialect?.() === 'postgres') {
      await this.model.sequelize.query('SELECT pg_advisory_xact_lock(hashtext(:lockKey))', {
        replacements: { lockKey: `receipt_${series}` },
        transaction
      });
    }

    const maxRecord = await this.model.findOne({
      where: { receiptSeries: series },
      paranoid: false,
      order: [['receiptNo', 'DESC']],
      attributes: ['receiptNo'],
      transaction
    });
    return (maxRecord && maxRecord.receiptNo ? maxRecord.receiptNo : 0) + 1;
  }

  async findByCustomer(customerId: string): Promise<any[]> {
    return this.findAll(
      { customerId },
      {
        include: [{ association: 'invoice' }],
        order: [['entryDate', 'DESC']]
      }
    );
  }
}

module.exports = ReceiptRepository;
