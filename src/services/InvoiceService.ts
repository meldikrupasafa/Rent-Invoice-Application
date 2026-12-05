import { BaseService } from './BaseService';
import { BadRequestError, NotFoundError } from '../utils/AppError';

export class InvoiceService extends BaseService<any> {
  private invoiceRepo: any;
  private invoiceItemModel: any;
  private productRepo: any;
  private customerRepo: any;
  private inventoryService: any;

  constructor(
    invoiceRepository: any,
    invoiceItemModel: any,
    productRepository: any,
    customerRepository: any,
    inventoryService: any
  ) {
    super(invoiceRepository);
    this.invoiceRepo = invoiceRepository;
    this.invoiceItemModel = invoiceItemModel;
    this.productRepo = productRepository;
    this.customerRepo = customerRepository;
    this.inventoryService = inventoryService;
  }

  calculateFinancials(
    items: any[] = [],
    discountType: string = 'fixed',
    discountVal: number | string = 0,
    advanceVal: number | string = 0,
    depositVal: number | string = 0,
    depositRecVal: number | string = 0
  ): any {
    const subTotal = items.reduce((sum, item) => {
      const q = Math.max(1, parseFloat(item.quantity) || 1);
      const r = Math.max(0, parseFloat(item.rate) || 0);
      return sum + q * r;
    }, 0);

    let discountAmount = 0;
    const discountInput = Math.max(0, parseFloat(String(discountVal)) || 0);
    if (discountType === 'percentage') {
      discountAmount = (subTotal * Math.min(100, discountInput)) / 100;
    } else {
      discountAmount = discountInput;
    }
    discountAmount = Math.min(discountAmount, subTotal);

    const totalAmount = Math.max(0, subTotal - discountAmount);
    const advanceAmount = Math.max(0, Math.min(parseFloat(String(advanceVal)) || 0, totalAmount));
    const pendingAmount = Math.max(0, totalAmount - advanceAmount);

    const depositAmount = Math.max(0, parseFloat(String(depositVal)) || 0);
    const depositReceived = Math.max(
      0,
      Math.min(parseFloat(String(depositRecVal)) || 0, depositAmount)
    );
    const depositPending = Math.max(0, depositAmount - depositReceived);

    return {
      subTotal: parseFloat(subTotal.toFixed(2)),
      discountType,
      discountValue: parseFloat(discountAmount.toFixed(2)),
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      advanceAmount: parseFloat(advanceAmount.toFixed(2)),
      pendingAmount: parseFloat(pendingAmount.toFixed(2)),
      depositAmount: parseFloat(depositAmount.toFixed(2)),
      depositReceived: parseFloat(depositReceived.toFixed(2)),
      depositPending: parseFloat(depositPending.toFixed(2))
    };
  }

  private async validateCustomerAndItems(
    customerId: string,
    items: any[],
    excludeInvoiceId?: string
  ): Promise<void> {
    const customer = await this.customerRepo.findById(customerId);
    if (!customer) {
      throw new BadRequestError('Selected customer does not exist.');
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new BadRequestError('At least one item must be added to the invoice.');
    }

    for (const item of items) {
      if (!item.deliveryDateTime || !item.returnDateTime) {
        throw new BadRequestError(
          `Delivery and return dates are required for item "${item.productCodeSnapshot || 'safa'}".`
        );
      }

      const dDate = new Date(item.deliveryDateTime);
      const rDate = new Date(item.returnDateTime);

      if (isNaN(dDate.getTime()) || isNaN(rDate.getTime())) {
        throw new BadRequestError(
          `Invalid date format for item "${item.productCodeSnapshot || 'safa'}".`
        );
      }

      if (rDate <= dDate) {
        throw new BadRequestError(
          `Return Date & Time must be after Delivery Date & Time for item "${item.productCodeSnapshot || 'safa'}".`
        );
      }

      if (item.productId) {
        const avail = await this.inventoryService.checkAvailability(
          item.productId,
          item.deliveryDateTime,
          item.returnDateTime,
          item.quantity || 1,
          excludeInvoiceId
        );
        if (!avail.isAvailable) {
          throw new BadRequestError(
            `Item ${avail.shortCode} only has ${avail.availableQty} available for the selected dates, but ${item.quantity || 1} requested.`
          );
        }
      }
    }
  }

  private async persistInvoiceItems(
    invoiceId: string,
    items: any[],
    transaction: any,
    existingItemsMap?: Map<string, any>
  ): Promise<string[]> {
    const statuses: string[] = [];

    for (const item of items) {
      let photoSnapshot = null;
      let shortCode = item.productCodeSnapshot || '';
      let title = item.productNameSnapshot || '';

      if (item.productId) {
        const product = await this.productRepo.findById(item.productId);
        if (product) {
          shortCode = product.shortCode;
          title = product.title || product.shortCode;
          photoSnapshot =
            product.photoUrls && product.photoUrls.length ? product.photoUrls[0] : null;
        }
      }

      const qty = parseInt(item.quantity, 10) || 1;
      const rate = parseFloat(item.rate) || 0;
      const prev = item.id && existingItemsMap ? existingItemsMap.get(String(item.id)) : null;
      const itemStatus = prev?.itemStatus || 'booked';
      statuses.push(itemStatus);

      await this.invoiceItemModel.create(
        {
          invoiceId,
          productId: item.productId || null,
          productNameSnapshot: title,
          productCodeSnapshot: shortCode,
          photoSnapshot: photoSnapshot || item.photoSnapshot || '/assets/logo.jpg',
          deliveryDateTime: item.deliveryDateTime ? new Date(item.deliveryDateTime) : null,
          returnDateTime: item.returnDateTime ? new Date(item.returnDateTime) : null,
          description: item.description || '',
          quantity: qty,
          rate,
          totalAmount: parseFloat((qty * rate).toFixed(2)),
          itemStatus,
          readyAt: prev?.readyAt || null,
          deliveredAt: prev?.deliveredAt || null,
          returnedAt: prev?.returnedAt || null,
          startKm: prev?.startKm || 0,
          remarks: item.remarks !== undefined ? item.remarks : prev?.remarks || ''
        },
        { transaction }
      );
    }

    return statuses;
  }

  async createRentalInvoice(invoiceData: any): Promise<any> {
    const {
      customerId,
      entryDate,
      items,
      discountType,
      discountValue,
      advanceAmount,
      paymentMode,
      depositAmount,
      depositReceived,
      notes
    } = invoiceData;

    await this.validateCustomerAndItems(customerId, items);

    const calc = this.calculateFinancials(
      items,
      discountType,
      discountValue,
      advanceAmount,
      depositAmount,
      depositReceived
    );

    return this.invoiceRepo.withTransaction(async (transaction: any) => {
      const series = 'RNT';
      const billNo = await this.invoiceRepo.getNextBillNumber(series, transaction);
      const invoiceNumber = `${series}# ${billNo}`;

      const invoice = await this.invoiceRepo.create(
        {
          series,
          billNo,
          invoiceNumber,
          invoiceType: 'rent',
          entryDate: entryDate ? new Date(entryDate) : new Date(),
          customerId,
          subTotal: calc.subTotal,
          discountType: calc.discountType,
          discountValue: calc.discountValue,
          totalAmount: calc.totalAmount,
          advanceAmount: calc.advanceAmount,
          paymentMode: paymentMode || 'CASH IN HAND',
          depositAmount: calc.depositAmount,
          depositReceived: calc.depositReceived,
          depositPending: calc.depositPending,
          pendingAmount: calc.pendingAmount,
          status: 'booked',
          notes
        },
        { transaction }
      );

      await this.persistInvoiceItems(invoice.id, items, transaction);

      return invoice;
    });
  }

  async updateRentalInvoice(id: string, invoiceData: any): Promise<any> {
    const existingInvoice = await this.invoiceRepo.findWithDetails(id);
    if (!existingInvoice) {
      throw new NotFoundError('Invoice not found.');
    }

    const {
      customerId,
      entryDate,
      items,
      discountType,
      discountValue,
      advanceAmount,
      paymentMode,
      depositAmount,
      depositReceived,
      notes
    } = invoiceData;

    await this.validateCustomerAndItems(customerId, items, id);

    const calc = this.calculateFinancials(
      items,
      discountType,
      discountValue,
      advanceAmount,
      depositAmount,
      depositReceived
    );

    return this.invoiceRepo.withTransaction(async (transaction: any) => {
      const existingItemsMap = new Map<string, any>();
      if (Array.isArray(existingInvoice.items)) {
        for (const prevItem of existingInvoice.items) {
          existingItemsMap.set(String(prevItem.id), prevItem);
        }
      }

      await this.invoiceItemModel.destroy({
        where: { invoiceId: id },
        force: true,
        transaction
      });

      const itemStatuses = await this.persistInvoiceItems(id, items, transaction, existingItemsMap);

      let nextStatus = existingInvoice.status || 'booked';
      if (itemStatuses.length > 0) {
        if (itemStatuses.every((s) => s === 'returned')) {
          nextStatus = calc.pendingAmount === 0 ? 'completed' : 'returned';
        } else if (itemStatuses.some((s) => s === 'delivered' || s === 'returned')) {
          nextStatus = 'delivered';
        } else if (itemStatuses.every((s) => s === 'ready')) {
          nextStatus = 'ready';
        } else {
          nextStatus = 'booked';
        }
      }

      existingInvoice.customerId = customerId;
      if (entryDate && !isNaN(new Date(entryDate).getTime())) {
        existingInvoice.entryDate = new Date(entryDate);
      }
      existingInvoice.subTotal = calc.subTotal;
      existingInvoice.discountType = calc.discountType;
      existingInvoice.discountValue = calc.discountValue;
      existingInvoice.totalAmount = calc.totalAmount;
      existingInvoice.advanceAmount = calc.advanceAmount;
      existingInvoice.paymentMode = paymentMode || 'CASH IN HAND';
      existingInvoice.depositAmount = calc.depositAmount;
      existingInvoice.depositReceived = calc.depositReceived;
      existingInvoice.depositPending = calc.depositPending;
      existingInvoice.pendingAmount = calc.pendingAmount;
      existingInvoice.status = nextStatus;
      existingInvoice.notes = notes;

      await existingInvoice.save({ transaction });
      return existingInvoice;
    });
  }

  async getInvoiceForViewOrPdf(id: string): Promise<any> {
    const invoice = await this.invoiceRepo.findWithDetails(id);
    if (!invoice) {
      throw new NotFoundError('Invoice not found.');
    }
    return invoice;
  }

  async deleteInvoice(id: string): Promise<boolean> {
    const invoice = await this.invoiceRepo.findById(id);
    if (!invoice) {
      throw new NotFoundError('Invoice not found.');
    }
    return this.invoiceRepo.withTransaction(async (transaction: any) => {
      await this.invoiceItemModel.destroy({
        where: { invoiceId: id },
        transaction
      });
      await invoice.destroy({ transaction });
      return true;
    });
  }
}

module.exports = InvoiceService;
