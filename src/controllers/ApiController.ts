import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';

export class ApiController extends BaseController {
  private inventoryService: any;
  private receiptService: any;
  private qrCodeService: any;
  private productService: any;
  private customerService: any;

  constructor(
    inventoryService: any,
    receiptService: any,
    qrCodeService: any,
    productService: any,
    customerService: any
  ) {
    super();
    this.inventoryService = inventoryService;
    this.receiptService = receiptService;
    this.qrCodeService = qrCodeService;
    this.productService = productService;
    this.customerService = customerService;
  }

  async checkAvailability(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { productId, deliveryDate, returnDate, quantity = 1, excludeInvoiceId } = req.query;
      const result = await this.inventoryService.checkAvailability(
        productId as string,
        deliveryDate as string,
        returnDate as string,
        quantity as any,
        excludeInvoiceId ? String(excludeInvoiceId) : undefined
      );
      return this.jsonOk(res, result);
    } catch (err) {
      next(err);
    }
  }

  async getCustomerPendingInvoices(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { customerId } = req.params;
      const invoices = await this.receiptService.getPendingInvoicesForCustomer(customerId);
      return this.jsonOk(res, invoices);
    } catch (err) {
      next(err);
    }
  }

  async getCustomerHistory(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { customerId } = req.params;
      const excludeInvoiceId = req.query.excludeInvoiceId
        ? String(req.query.excludeInvoiceId)
        : undefined;
      const history = await this.customerService.getCustomerInvoiceHistorySummary(
        customerId,
        excludeInvoiceId
      );
      return this.jsonOk(res, history);
    } catch (err) {
      next(err);
    }
  }

  async generateUpiQr(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { amount, invoiceNumber } = req.query;
      const upiUri = this.qrCodeService.generateUpiUri(amount as any, invoiceNumber as string);
      const qrDataUrl = await this.qrCodeService.generateQrDataUrl(upiUri);
      return this.jsonOk(res, { upiUri, qrDataUrl });
    } catch (err) {
      next(err);
    }
  }

  async searchProducts(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const query = (req.query.q as string) || '';
      const products = await this.productService.getAllProducts(query);
      return this.jsonOk(res, products);
    } catch (err) {
      next(err);
    }
  }

  async searchCustomers(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const query = (req.query.q as string) || '';
      const customers = await this.customerService.searchCustomers(query);
      return this.jsonOk(res, customers);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ApiController;
