import { BaseRepository } from './BaseRepository';

export class DepositRepository extends BaseRepository<any> {
  async findByInvoice(invoiceId: string): Promise<any[]> {
    return this.findAll(
      { invoiceId },
      {
        order: [['transactionDate', 'DESC']]
      }
    );
  }
}

module.exports = DepositRepository;
