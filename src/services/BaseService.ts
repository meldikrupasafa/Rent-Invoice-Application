import { BaseRepository } from '../repositories/BaseRepository';

export class BaseService<TRepo extends BaseRepository<any> = any> {
  protected repository: TRepo;

  constructor(repository: TRepo) {
    this.repository = repository;
  }

  /**
   * Computes order, quantity, and financial summaries from line items while counting
   * invoice-level amounts (advance, deposit, pending) once per unique invoice.
   */
  protected summarizeUniqueInvoiceItems(items: any[] = []): {
    totalOrders: number;
    totalProducts: number;
    totalQty: number;
    advance: number;
    deposit: number;
    pending: number;
  } {
    const uniqueInvoices = new Map<string, any>();
    let totalQty = 0;

    for (const item of items) {
      totalQty += parseInt(String(item.quantity || 1), 10) || 1;
      const inv = item.invoice;
      const invKey = String(item.invoiceId || inv?.id || '');
      if (inv && invKey && !uniqueInvoices.has(invKey)) {
        uniqueInvoices.set(invKey, inv);
      }
    }

    let advance = 0;
    let deposit = 0;
    let pending = 0;
    for (const inv of uniqueInvoices.values()) {
      advance += parseFloat(inv.advanceAmount || 0) || 0;
      deposit += parseFloat(inv.depositReceived || 0) || 0;
      pending += parseFloat(inv.pendingAmount || 0) || 0;
    }

    return {
      totalOrders: uniqueInvoices.size || new Set(items.map((i: any) => i.invoiceId)).size,
      totalProducts: items.length,
      totalQty,
      advance,
      deposit,
      pending
    };
  }
}

(BaseService as any).BaseService = BaseService;
(BaseService as any).default = BaseService;
module.exports = BaseService;
