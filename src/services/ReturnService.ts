import { Op } from 'sequelize';
import { BaseService } from './BaseService';
import { NotFoundError } from '../utils/AppError';
const DateFormatter = require('../utils/DateFormatter');

export class ReturnService extends BaseService<any> {
  private invoiceItemModel: any;
  private invoiceRepo: any;
  private depositRepo: any;
  private whatsAppService: any;

  constructor(
    invoiceItemModel: any,
    invoiceRepository: any,
    depositRepository: any,
    whatsAppService: any
  ) {
    super(invoiceRepository);
    this.invoiceItemModel = invoiceItemModel;
    this.invoiceRepo = invoiceRepository;
    this.depositRepo = depositRepository;
    this.whatsAppService = whatsAppService;
  }

  async getReturnList({
    status = 'pending',
    startDate,
    endDate,
    search = ''
  }: any = {}): Promise<any> {
    const itemFilter: any = {};
    if (status === 'pending') {
      itemFilter.itemStatus = { [Op.in]: ['delivered', 'ready'] };
    } else if (status === 'returned') {
      itemFilter.itemStatus = 'returned';
    }

    if (startDate && endDate) {
      itemFilter.returnDateTime = {
        [Op.between]: [
          DateFormatter.parseFilterStart(startDate),
          DateFormatter.parseFilterEnd(endDate)
        ]
      };
    } else if (startDate) {
      itemFilter.returnDateTime = { [Op.gte]: DateFormatter.parseFilterStart(startDate) };
    } else if (endDate) {
      itemFilter.returnDateTime = { [Op.lte]: DateFormatter.parseFilterEnd(endDate) };
    }

    const searchClauses = await this.invoiceRepo.getInvoiceItemSearchClauses(search);
    if (searchClauses.length > 0) {
      itemFilter[Op.or] = searchClauses;
    }

    const items = await this.invoiceItemModel.findAll({
      where: itemFilter,
      include: [
        {
          association: 'invoice',
          include: [{ association: 'customer' }]
        },
        { association: 'product' }
      ],
      order: [['returnDateTime', 'ASC']]
    });

    const summary = {
      totalOrders: new Set(items.map((i: any) => i.invoiceId)).size,
      totalProducts: items.length,
      totalQty: items.reduce((sum: number, i: any) => sum + (i.quantity || 1), 0),
      deposit: items.reduce(
        (sum: number, i: any) => sum + parseFloat(i.invoice?.depositReceived || 0),
        0
      ),
      pending: items.reduce(
        (sum: number, i: any) => sum + parseFloat(i.invoice?.pendingAmount || 0),
        0
      )
    };

    return { summary, items };
  }

  async markItemReturned(
    itemId: string,
    { returnDate, returnedQty: _returnedQty = 1, remarks, sendWhatsApp = false }: any
  ): Promise<any> {
    const item = await this.invoiceItemModel.findByPk(itemId, {
      include: [{ association: 'invoice', include: [{ association: 'customer' }] }]
    });
    if (!item) throw new NotFoundError('Item not found.');

    item.itemStatus = 'returned';
    item.returnedAt = returnDate ? new Date(returnDate) : new Date();
    if (remarks) item.remarks = remarks;
    await item.save();

    const invoice = await this.invoiceRepo.findWithDetails(item.invoiceId);
    if (invoice) {
      const allReturned = invoice.items.every((i: any) => i.itemStatus === 'returned');
      if (allReturned) {
        invoice.status = 'returned';
        await invoice.save();
      }
    }

    let whatsappUrl = null;
    if (sendWhatsApp && item.invoice && item.invoice.customer) {
      whatsappUrl = this.whatsAppService.buildReturnAlertUrl(item.invoice, item);
    }

    return { item, whatsappUrl };
  }

  async refundSecurityDeposit(
    invoiceId: string,
    refundAmount: number | string,
    paymentMode: string = 'CASH IN HAND',
    notes: string = ''
  ): Promise<any> {
    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) throw new NotFoundError('Invoice not found.');

    const deposit = await this.depositRepo.create({
      invoiceId,
      customerId: invoice.customerId,
      transactionType: 'refunded',
      amount: parseFloat(String(refundAmount)) || 0,
      paymentMode,
      transactionDate: new Date(),
      notes
    });

    return deposit;
  }
}

module.exports = ReturnService;
