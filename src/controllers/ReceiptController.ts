import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class ReceiptController extends BaseController {
  private receiptService: any;
  private customerService: any;
  private qrCodeService: any;
  private businessRepo: any;

  constructor(
    receiptService: any,
    customerService: any,
    qrCodeService: any,
    businessProfileRepository: any
  ) {
    super();
    this.receiptService = receiptService;
    this.customerService = customerService;
    this.qrCodeService = qrCodeService;
    this.businessRepo = businessProfileRepository;
  }

  async showCreateForm(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { customerId, invoiceId } = req.query;
      const customers = await this.customerService.searchCustomers();
      const nextReceiptNo = await this.receiptService.receiptRepo.getNextReceiptNumber('RC');
      const business = await this.businessRepo.getProfile();

      let pendingInvoices: any[] = [];
      let prefilledAmount = 0;

      if (customerId) {
        pendingInvoices = await this.receiptService.getPendingInvoicesForCustomer(
          customerId as string
        );
        if (invoiceId) {
          const inv = pendingInvoices.find((i: any) => i.id === invoiceId);
          if (inv) prefilledAmount = parseFloat(inv.pendingAmount);
        }
      }

      const upiUri = this.qrCodeService.generateUpiUri(
        prefilledAmount,
        `RC#${nextReceiptNo}`,
        business?.upiId
      );
      const qrDataUrl = await this.qrCodeService.generateQrDataUrl(upiUri);

      this.renderView(res, 'pages/receipts/create', {
        title: 'Receipt Entry',
        customers,
        selectedCustomerId: (customerId as string) || '',
        selectedInvoiceId: (invoiceId as string) || '',
        pendingInvoices,
        series: 'RC',
        receiptNo: nextReceiptNo,
        prefilledAmount,
        qrDataUrl,
        upiUri,
        business,
        DateFormatter,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const receipt = await this.receiptService.createReceipt(req.body);
      if (
        req.xhr ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        req.headers.accept?.includes('json')
      ) {
        return this.jsonCreated(
          res,
          { receipt, redirectUrl: '/invoices' },
          'Received Amt Successfully'
        );
      }
      return this.redirectWithToast(res, '/invoices', 'success', 'Received Amt Successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ReceiptController;
