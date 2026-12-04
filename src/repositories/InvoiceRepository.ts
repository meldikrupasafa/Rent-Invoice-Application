import { Op } from 'sequelize';
import { BaseRepository } from './BaseRepository';
const DateFormatter = require('../utils/DateFormatter');

export interface IInvoiceFilterOptions {
  status?: string;
  startDate?: string | Date;
  endDate?: string | Date;
  search?: string;
  page?: number | string;
  limit?: number | string;
}

export class InvoiceRepository extends BaseRepository<any> {
  async getNextBillNumber(series: string = 'RNT', transaction?: any): Promise<number> {
    if (transaction && this.model.sequelize?.getDialect?.() === 'postgres') {
      await this.model.sequelize.query('SELECT pg_advisory_xact_lock(hashtext(:lockKey))', {
        replacements: { lockKey: `invoice_${series}` },
        transaction
      });
    }

    const maxRecord = await this.model.findOne({
      where: { series },
      paranoid: false,
      order: [['billNo', 'DESC']],
      attributes: ['billNo'],
      transaction
    });
    let nextBill = (maxRecord && maxRecord.billNo ? maxRecord.billNo : 0) + 1;

    while (
      await this.model.findOne({
        where: { invoiceNumber: `${series}# ${nextBill}` },
        paranoid: false,
        attributes: ['id'],
        transaction
      })
    ) {
      nextBill += 1;
    }

    return nextBill;
  }

  async findWithDetails(id: string): Promise<any> {
    return this.findById(id, {
      include: [
        { association: 'customer' },
        { association: 'items' },
        { association: 'receipts' },
        { association: 'deposits' }
      ]
    });
  }

  async findByInvoiceNumber(invoiceNumber: string): Promise<any> {
    return this.findOne(
      { invoiceNumber },
      {
        include: [{ association: 'customer' }, { association: 'items' }]
      }
    );
  }

  async getFilteredInvoices({
    status = 'all',
    startDate,
    endDate,
    search = '',
    page = 1,
    limit = 20
  }: IInvoiceFilterOptions = {}): Promise<any> {
    const filter: any = {};

    if (status === 'active') {
      filter.status = { [Op.in]: ['booked', 'ready', 'delivered'] };
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    if (startDate && endDate) {
      filter.entryDate = {
        [Op.between]: [
          DateFormatter.parseFilterStart(startDate),
          DateFormatter.parseFilterEnd(endDate)
        ]
      };
    } else if (startDate) {
      filter.entryDate = { [Op.gte]: DateFormatter.parseFilterStart(startDate) };
    } else if (endDate) {
      filter.entryDate = { [Op.lte]: DateFormatter.parseFilterEnd(endDate) };
    }

    const include: any[] = [
      {
        association: 'customer',
        where: search
          ? {
              [Op.or]: [
                { fullName: { [Op.iLike]: `%${search}%` } },
                { mobilePrimary: { [Op.iLike]: `%${search}%` } },
                { billingAddress: { [Op.iLike]: `%${search}%` } }
              ]
            }
          : undefined
      },
      { association: 'items' }
    ];

    const numPage = typeof page === 'string' ? parseInt(page, 10) : page;
    const numLimit = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    const offset = Math.max(0, (numPage - 1) * numLimit);

    const { count, rows } = await this.model.findAndCountAll({
      where: filter,
      include,
      limit: numLimit,
      offset,
      order: [['billNo', 'DESC']],
      distinct: true
    });

    // Compute summary totals
    const allMatches = await this.model.findAll({
      where: filter,
      include: search ? include.slice(0, 1) : [],
      attributes: ['subTotal', 'discountValue', 'totalAmount', 'advanceAmount', 'pendingAmount']
    });

    const summary = allMatches.reduce(
      (acc: any, inv: any) => {
        acc.totalInvoiced += parseFloat(inv.subTotal || 0);
        acc.totalDiscount += parseFloat(inv.discountValue || 0);
        acc.totalReceived += parseFloat(inv.advanceAmount || 0);
        acc.totalPending += parseFloat(inv.pendingAmount || 0);
        return acc;
      },
      { totalInvoiced: 0, totalDiscount: 0, totalReceived: 0, totalPending: 0 }
    );

    return {
      total: count,
      page: numPage,
      limit: numLimit,
      totalPages: Math.ceil(count / numLimit),
      summary,
      data: rows
    };
  }
}

module.exports = InvoiceRepository;
