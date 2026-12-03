import { Op } from 'sequelize';
import { BaseService } from './BaseService';
import { BadRequestError, NotFoundError } from '../utils/AppError';

export class ReceiptService extends BaseService<any> {
  private receiptRepo: any;
  private invoiceRepo: any;
  private customerRepo: any;

  constructor(receiptRepository: any, invoiceRepository: any, customerRepository: any) {
    super(receiptRepository);
    this.receiptRepo = receiptRepository;
    this.invoiceRepo = invoiceRepository;
    this.customerRepo = customerRepository;
  }

  async getPendingInvoicesForCustomer(customerId: string): Promise<any[]> {
    const customer = await this.customerRepo.findById(customerId);
    if (!customer) throw new NotFoundError('Customer not found.');

    return this.invoiceRepo.findAll(
      {
        customerId,
        pendingAmount: { [Op.gt]: 0 }
      },
      {
        order: [['billNo', 'ASC']]
      }
    );
  }

  async createReceipt(receiptData: any): Promise<any> {
    const {
      customerId,
      invoiceId,
      receivedAmount,
      discountAllowed,
      paymentMode,
      transactionRef,
      notes
    } = receiptData;

    const amt = parseFloat(receivedAmount) || 0;
    if (amt <= 0) {
      throw new BadRequestError('Received amount must be greater than 0.');
    }

    return this.receiptRepo.withTransaction(async (transaction: any) => {
      const series = 'RC';
      const receiptNo = await this.receiptRepo.getNextReceiptNumber(series, transaction);

      const receipt = await this.receiptRepo.create(
        {
          receiptSeries: series,
          receiptNo,
          entryDate: new Date(),
          customerId,
          invoiceId: invoiceId || null,
          receivedAmount: amt,
          discountAllowed: parseFloat(discountAllowed) || 0,
          paymentMode: paymentMode || 'CASH IN HAND',
          transactionRef,
          notes
        },
        { transaction }
      );

      if (invoiceId) {
        const invoice = await this.invoiceRepo.findById(invoiceId, { transaction });
        if (invoice) {
          const newPending = Math.max(0, parseFloat(invoice.pendingAmount) - amt);
          invoice.pendingAmount = newPending;
          invoice.advanceAmount = parseFloat(invoice.advanceAmount) + amt;
          if (
            newPending === 0 &&
            (invoice.status === 'returned' || invoice.status === 'delivered')
          ) {
            invoice.status = 'completed';
          }
          await invoice.save({ transaction });
        }
      }

      return receipt;
    });
  }
}

module.exports = ReceiptService;
