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

  async findMatchingCustomerIds(search: string): Promise<string[]> {
    const cleanSearch = typeof search === 'string' ? search.trim() : '';
    if (!cleanSearch) return [];
    const CustomerModel = this.model.sequelize?.models?.Customer;
    if (!CustomerModel) return [];

    const matchedCustomers = await CustomerModel.findAll({
      where: {
        [Op.or]: [
          { fullName: { [Op.iLike]: `%${cleanSearch}%` } },
          { mobilePrimary: { [Op.iLike]: `%${cleanSearch}%` } },
          { mobileSecondary: { [Op.iLike]: `%${cleanSearch}%` } },
          { billingAddress: { [Op.iLike]: `%${cleanSearch}%` } }
        ]
      },
      attributes: ['id'],
      raw: true
    });
    return matchedCustomers.map((c: any) => c.id);
  }

  async findMatchingInvoiceIds(search: string): Promise<string[]> {
    const cleanSearch = typeof search === 'string' ? search.trim() : '';
    if (!cleanSearch) return [];

    const matchingCustomerIds = await this.findMatchingCustomerIds(cleanSearch);
    const clauses: any[] = [
      { invoiceNumber: { [Op.iLike]: `%${cleanSearch}%` } },
      { notes: { [Op.iLike]: `%${cleanSearch}%` } }
    ];
    if (/^\d+$/.test(cleanSearch)) {
      clauses.push({ billNo: parseInt(cleanSearch, 10) });
    }
    if (matchingCustomerIds.length > 0) {
      clauses.push({ customerId: { [Op.in]: matchingCustomerIds } });
    }

    const matched = await this.model.findAll({
      where: { [Op.or]: clauses },
      attributes: ['id'],
      raw: true
    });
    return matched.map((inv: any) => inv.id);
  }

  async getInvoiceItemSearchClauses(search: string): Promise<any[]> {
    const cleanSearch = typeof search === 'string' ? search.trim() : '';
    if (!cleanSearch) return [];

    const matchingInvoiceIds = await this.findMatchingInvoiceIds(cleanSearch);
    const clauses: any[] = [
      { productCodeSnapshot: { [Op.iLike]: `%${cleanSearch}%` } },
      { productNameSnapshot: { [Op.iLike]: `%${cleanSearch}%` } },
      { description: { [Op.iLike]: `%${cleanSearch}%` } }
    ];
    if (matchingInvoiceIds.length > 0) {
      clauses.push({ invoiceId: { [Op.in]: matchingInvoiceIds } });
    }
    return clauses;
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

    const cleanSearch = typeof search === 'string' ? search.trim() : '';
    if (cleanSearch) {
      const matchingCustomerIds = await this.findMatchingCustomerIds(cleanSearch);

      const searchClauses: any[] = [
        { invoiceNumber: { [Op.iLike]: `%${cleanSearch}%` } },
        { notes: { [Op.iLike]: `%${cleanSearch}%` } }
      ];
      if (/^\d+$/.test(cleanSearch)) {
        searchClauses.push({ billNo: parseInt(cleanSearch, 10) });
      }
      if (matchingCustomerIds.length > 0) {
        searchClauses.push({ customerId: { [Op.in]: matchingCustomerIds } });
      }
      filter[Op.or] = searchClauses;
    }

    const include: any[] = [{ association: 'customer' }, { association: 'items' }];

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
