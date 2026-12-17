import { BaseService } from './BaseService';
import { NotFoundError } from '../utils/AppError';

export class CustomerService extends BaseService<any> {
  private customerRepo: any;

  constructor(customerRepository: any) {
    super(customerRepository);
    this.customerRepo = customerRepository;
  }

  async searchCustomers(query: string = ''): Promise<any[]> {
    return this.customerRepo.searchCustomers(query);
  }

  async createCustomer(customerData: any, photoUrls: string[] = []): Promise<any> {
    const payload = {
      ...customerData,
      photoUrls: photoUrls.length ? photoUrls : []
    };
    return this.customerRepo.create(payload);
  }

  async getCustomerById(id: string): Promise<any> {
    return this.customerRepo.findById(id);
  }

  async updateCustomer(id: string, customerData: any, newPhotoUrls: string[] = []): Promise<any> {
    const customer = await this.customerRepo.findById(id);
    if (!customer) throw new Error('Customer not found');

    let existingPhotos = customerData.existingPhotos || [];
    if (typeof existingPhotos === 'string') {
      existingPhotos = [existingPhotos];
    }

    const mergedPhotos = [...existingPhotos, ...newPhotoUrls].slice(0, 4);

    const payload = {
      ...customerData,
      photoUrls: mergedPhotos
    };
    delete payload.existingPhotos;

    return this.customerRepo.update(id, payload);
  }

  async getCustomerWithHistory(id: string): Promise<any> {
    return this.customerRepo.findById(id, {
      include: [
        { association: 'invoices', include: [{ association: 'items' }] },
        { association: 'receipts' }
      ]
    });
  }

  async getCustomerInvoiceHistorySummary(
    customerId: string,
    excludeInvoiceId?: string
  ): Promise<any> {
    const customer = await this.customerRepo.findById(customerId, {
      include: [
        {
          association: 'invoices',
          required: false,
          include: [
            { association: 'items', required: false },
            { association: 'deposits', required: false }
          ]
        }
      ]
    });
    if (!customer) {
      throw new NotFoundError('Customer not found.');
    }

    const allInvoices: any[] = Array.isArray(customer.invoices) ? customer.invoices : [];
    const filtered = allInvoices
      .filter((inv) => !excludeInvoiceId || String(inv.id) !== String(excludeInvoiceId))
      .sort((a, b) => {
        const billDiff = (parseInt(b.billNo, 10) || 0) - (parseInt(a.billNo, 10) || 0);
        if (billDiff !== 0) return billDiff;
        return new Date(b.entryDate || 0).getTime() - new Date(a.entryDate || 0).getTime();
      });

    let totalBilled = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalDepositHeld = 0;
    let activeOrdersCount = 0;

    const mappedInvoices = filtered.map((inv) => {
      const totalAmount = parseFloat(inv.totalAmount || 0) || 0;
      const advanceAmount = parseFloat(inv.advanceAmount || 0) || 0;
      const pendingAmount = parseFloat(inv.pendingAmount || 0) || 0;
      const depositReceived = parseFloat(inv.depositReceived || 0) || 0;
      const refundedDeposit = Array.isArray(inv.deposits)
        ? inv.deposits
            .filter((d: any) => d.transactionType === 'refunded')
            .reduce((sum: number, d: any) => sum + (parseFloat(d.amount || 0) || 0), 0)
        : 0;
      const netDepositHeld = Math.max(0, depositReceived - refundedDeposit);

      totalBilled += totalAmount;
      totalPaid += advanceAmount;
      totalPending += pendingAmount;
      totalDepositHeld += netDepositHeld;
      if (['booked', 'ready', 'delivered'].includes(String(inv.status || ''))) {
        activeOrdersCount += 1;
      }

      const items = Array.isArray(inv.items)
        ? inv.items.map((item: any) => ({
            id: item.id,
            productCodeSnapshot: item.productCodeSnapshot || '',
            productNameSnapshot: item.productNameSnapshot || '',
            quantity: parseInt(item.quantity, 10) || 1,
            rate: parseFloat(item.rate || 0) || 0,
            totalAmount: parseFloat(item.totalAmount || 0) || 0,
            itemStatus: item.itemStatus || 'booked'
          }))
        : [];

      return {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber || `${inv.series || 'RNT'}# ${inv.billNo || ''}`,
        entryDate: inv.entryDate,
        status: inv.status || 'booked',
        notes: inv.notes || '',
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        advanceAmount: parseFloat(advanceAmount.toFixed(2)),
        pendingAmount: parseFloat(pendingAmount.toFixed(2)),
        depositHeld: parseFloat(netDepositHeld.toFixed(2)),
        items
      };
    });

    return {
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        mobilePrimary: customer.mobilePrimary,
        billingAddress: customer.billingAddress || ''
      },
      summary: {
        totalInvoices: mappedInvoices.length,
        activeOrdersCount,
        totalBilled: parseFloat(totalBilled.toFixed(2)),
        totalPaid: parseFloat(totalPaid.toFixed(2)),
        totalPending: parseFloat(totalPending.toFixed(2)),
        totalDepositHeld: parseFloat(totalDepositHeld.toFixed(2))
      },
      invoices: mappedInvoices.slice(0, 10)
    };
  }

  async deleteCustomer(id: string): Promise<any> {
    const customer = await this.customerRepo.findById(id);
    if (!customer) throw new Error('Customer not found');
    return this.customerRepo.delete(id);
  }
}

module.exports = CustomerService;
