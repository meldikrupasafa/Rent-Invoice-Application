import { Op } from 'sequelize';
import { BaseService } from './BaseService';
import { NotFoundError } from '../utils/AppError';
const DateFormatter = require('../utils/DateFormatter');

export class DeliveryService extends BaseService<any> {
  private invoiceItemModel: any;
  private invoiceRepo: any;
  private whatsAppService: any;

  constructor(invoiceItemModel: any, invoiceRepository: any, whatsAppService: any) {
    super(invoiceRepository);
    this.invoiceItemModel = invoiceItemModel;
    this.invoiceRepo = invoiceRepository;
    this.whatsAppService = whatsAppService;
  }

  async getDeliveryList({
    status = 'pending',
    startDate,
    endDate,
    search = '',
    page: _page = 1,
    limit: _limit = 20
  }: any = {}): Promise<any> {
    const itemFilter: any = {};
    if (status === 'pending') {
      itemFilter.itemStatus = { [Op.in]: ['booked', 'ready'] };
    } else if (status === 'delivered') {
      itemFilter.itemStatus = 'delivered';
    }

    if (startDate && endDate) {
      itemFilter.deliveryDateTime = {
        [Op.between]: [
          DateFormatter.parseFilterStart(startDate),
          DateFormatter.parseFilterEnd(endDate)
        ]
      };
    } else if (startDate) {
      itemFilter.deliveryDateTime = { [Op.gte]: DateFormatter.parseFilterStart(startDate) };
    } else if (endDate) {
      itemFilter.deliveryDateTime = { [Op.lte]: DateFormatter.parseFilterEnd(endDate) };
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
      order: [['deliveryDateTime', 'ASC']]
    });

    const summary = {
      totalOrders: new Set(items.map((i: any) => i.invoiceId)).size,
      totalProducts: items.length,
      totalQty: items.reduce((sum: number, i: any) => sum + (i.quantity || 1), 0),
      advance: items.reduce(
        (sum: number, i: any) => sum + parseFloat(i.invoice?.advanceAmount || 0),
        0
      ),
      deposit: items.reduce(
        (sum: number, i: any) => sum + parseFloat(i.invoice?.depositReceived || 0),
        0
      ),
      pending: items.reduce(
        (sum: number, i: any) => sum + parseFloat(i.invoice?.pendingAmount || 0),
        0
      )
    };

    return {
      summary,
      items
    };
  }

  async markItemReady(itemId: string, { date, remarks, sendWhatsApp = false }: any): Promise<any> {
    const item = await this.invoiceItemModel.findByPk(itemId, {
      include: [{ association: 'invoice', include: [{ association: 'customer' }] }]
    });
    if (!item) throw new NotFoundError('Item not found.');

    item.itemStatus = 'ready';
    item.readyAt = date ? new Date(date) : new Date();
    if (remarks) item.remarks = remarks;
    await item.save();

    const invoice = await this.invoiceRepo.findWithDetails(item.invoiceId);
    if (invoice) {
      const allReady = invoice.items.every(
        (i: any) => i.itemStatus === 'ready' || i.itemStatus === 'delivered'
      );
      if (allReady && invoice.status === 'booked') {
        invoice.status = 'ready';
        await invoice.save();
      }
    }

    let whatsappUrl = null;
    if (sendWhatsApp && item.invoice && item.invoice.customer) {
      whatsappUrl = this.whatsAppService.buildReadyAlertUrl(item.invoice, item);
    }

    return { item, whatsappUrl };
  }

  async markItemDelivered(
    itemId: string,
    { date, startKm = 0, remarks, sendWhatsApp = false }: any
  ): Promise<any> {
    const item = await this.invoiceItemModel.findByPk(itemId, {
      include: [{ association: 'invoice', include: [{ association: 'customer' }] }]
    });
    if (!item) throw new NotFoundError('Item not found.');

    item.itemStatus = 'delivered';
    item.deliveredAt = date ? new Date(date) : new Date();
    item.startKm = parseInt(startKm, 10) || 0;
    if (remarks) item.remarks = remarks;
    await item.save();

    const invoice = await this.invoiceRepo.findWithDetails(item.invoiceId);
    if (invoice) {
      const allDelivered = invoice.items.every(
        (i: any) => i.itemStatus === 'delivered' || i.itemStatus === 'returned'
      );
      if (allDelivered) {
        invoice.status = 'delivered';
        await invoice.save();
      }
    }

    let whatsappUrl = null;
    if (sendWhatsApp && item.invoice && item.invoice.customer) {
      whatsappUrl = this.whatsAppService.buildDeliveredAlertUrl(item.invoice, item);
    }

    return { item, whatsappUrl };
  }
}

module.exports = DeliveryService;
