import { BaseRepository } from './BaseRepository';

export class ReceiptRepository extends BaseRepository<any> {
  async getNextReceiptNumber(series: string = 'RC'): Promise<number> {
    const maxRecord = await this.model.findOne({
      where: { receiptSeries: series },
      order: [['receiptNo', 'DESC']],
      attributes: ['receiptNo']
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
