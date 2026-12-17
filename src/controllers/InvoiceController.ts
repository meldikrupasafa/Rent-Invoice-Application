import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class InvoiceController extends BaseController {
  private invoiceService: any;
  private customerService: any;
  private productService: any;
  private pdfService: any;
  private whatsAppService: any;
  private qrCodeService: any;

  constructor(
    invoiceService: any,
    customerService: any,
    productService: any,
    pdfService: any,
    whatsAppService: any,
    qrCodeService: any
  ) {
    super();
    this.invoiceService = invoiceService;
    this.customerService = customerService;
    this.productService = productService;
    this.pdfService = pdfService;
    this.whatsAppService = whatsAppService;
    this.qrCodeService = qrCodeService;

    this.list = this.list.bind(this);
    this.showCreateForm = this.showCreateForm.bind(this);
    this.create = this.create.bind(this);
    this.showEditForm = this.showEditForm.bind(this);
    this.update = this.update.bind(this);
    this.view = this.view.bind(this);
    this.downloadPdf = this.downloadPdf.bind(this);
    this.printHtml = this.printHtml.bind(this);
    this.shareOnWhatsApp = this.shareOnWhatsApp.bind(this);
  }

  private getBaseUrl(req: Request): string {
    const host = req.get('host');
    if (host) {
      return `${req.protocol}://${host}`;
    }
    return '';
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const status = (req.query.status as string) || 'all';
      const { search, page = 1 } = req.query;
      const startDate = req.query.startDate ? String(req.query.startDate).trim() : '';
      const endDate = req.query.endDate ? String(req.query.endDate).trim() : '';

      const result = await this.invoiceService.invoiceRepo.getFilteredInvoices({
        status,
        startDate,
        endDate,
        search,
        page
      });

      this.renderView(res, 'pages/invoices/list', {
        title: 'Rent Invoice List',
        invoices: result.data,
        summary: result.summary,
        totalCount: result.total,
        page: result.page,
        totalPages: result.totalPages,
        currentStatus: status,
        startDate,
        endDate,
        search: (search as string) || '',
        appBaseUrl: this.getBaseUrl(req),
        whatsAppService: this.whatsAppService,
        CurrencyFormatter,
        DateFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async showCreateForm(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const customers = await this.customerService.searchCustomers();
      const products = await this.productService.getAllProducts();
      const nextBillNo = await this.invoiceService.invoiceRepo.getNextBillNumber('RNT');

      this.renderView(res, 'pages/invoices/create', {
        title: 'Rent Invoice Entry',
        invoice: null,
        selectedCustomerId: (req.query.customerId as string) || '',
        customers,
        products,
        series: 'RNT',
        billNo: nextBillNo,
        currentDateTime: DateFormatter.toDisplayDateTime(new Date()),
        DateFormatter,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.createRentalInvoice(req.body);
      if (this.wantsJson(req)) {
        return this.jsonCreated(
          res,
          {
            invoice,
            redirectUrl: `/invoices/view/${invoice.id}`
          },
          'Saved Successfully'
        );
      }
      return this.redirectWithToast(
        res,
        `/invoices/view/${invoice.id}`,
        'success',
        'Saved Successfully'
      );
    } catch (err) {
      next(err);
    }
  }

  async showEditForm(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.getInvoiceForViewOrPdf(req.params.id);
      const customers = await this.customerService.searchCustomers();
      const products = await this.productService.getAllProducts();

      this.renderView(res, 'pages/invoices/create', {
        title: `Edit ${invoice.invoiceNumber || 'Invoice'}`,
        invoice,
        customers,
        products,
        series: invoice.series || 'RNT',
        billNo: invoice.billNo,
        currentDateTime: DateFormatter.toDisplayDateTime(invoice.entryDate),
        DateFormatter,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.updateRentalInvoice(req.params.id, req.body);
      if (this.wantsJson(req)) {
        return this.jsonOk(
          res,
          {
            invoice,
            redirectUrl: `/invoices/view/${invoice.id}`
          },
          'Invoice updated successfully!'
        );
      }
      return this.redirectWithToast(
        res,
        `/invoices/view/${invoice.id}`,
        'success',
        'Invoice updated successfully!'
      );
    } catch (err) {
      next(err);
    }
  }

  async view(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.getInvoiceForViewOrPdf(req.params.id);
      const business =
        await this.invoiceService.invoiceRepo.model.sequelize.models.BusinessProfile.findOne();

      const upiUri = this.qrCodeService.generateUpiUri(
        invoice.pendingAmount,
        invoice.invoiceNumber,
        business?.upiId
      );
      const qrDataUrl = await this.qrCodeService.generateQrDataUrl(upiUri);

      const appBaseUrl = this.getBaseUrl(req);
      const waShareUrl = this.whatsAppService.buildInvoiceShareUrl(invoice, appBaseUrl);
      const waPaymentReminderUrl = this.whatsAppService.buildPaymentReminderUrl(invoice);

      this.renderView(res, 'pages/invoices/view', {
        title: `Invoice ${invoice.invoiceNumber}`,
        invoice,
        business,
        qrDataUrl,
        upiUri,
        waShareUrl,
        waPaymentReminderUrl,
        DateFormatter,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async downloadPdf(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.getInvoiceForViewOrPdf(req.params.id);
      if (!invoice) {
        return res.status(404).send('Invoice not found');
      }

      const pdfBuffer = await this.pdfService.generatePdfBuffer(invoice);
      const buffer = Buffer.isBuffer(pdfBuffer) ? pdfBuffer : Buffer.from(pdfBuffer);

      const invoiceNum = (
        invoice.invoiceNumber || `${invoice.series || 'RNT'}-${invoice.billNo || '0'}`
      ).replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `Invoice-${invoiceNum}.pdf`;
      const isDownload = req.query.download === '1' || req.query.download === 'true';

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', buffer.length);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader(
        'Content-Disposition',
        `${isDownload ? 'attachment' : 'inline'}; filename="${filename}"`
      );
      return res.end(buffer);
    } catch (err) {
      next(err);
    }
  }

  async printHtml(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.getInvoiceForViewOrPdf(req.params.id);
      if (!invoice) {
        return res.status(404).send('Invoice not found');
      }
      const html = await this.pdfService.renderInvoiceHtml(invoice);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(html);
    } catch (err) {
      next(err);
    }
  }

  async shareOnWhatsApp(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const invoice = await this.invoiceService.getInvoiceForViewOrPdf(req.params.id);
      if (!invoice) {
        return res.status(404).send('Invoice not found');
      }
      const url = this.whatsAppService.buildInvoiceShareUrl(invoice, this.getBaseUrl(req));

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Opening WhatsApp...</title>
  <meta http-equiv="refresh" content="0;url=${url}">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #f8fafc; color: #1e293b; text-align: center; padding: 20px; }
    .card { background: white; padding: 28px; border-radius: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); max-width: 360px; width: 100%; border: 1px solid #e2e8f0; }
    .btn { display: inline-block; background: #059669; color: white; padding: 12px 24px; border-radius: 14px; text-decoration: none; font-weight: bold; font-size: 14px; margin-top: 16px; box-shadow: 0 2px 8px rgba(5,150,105,0.25); }
  </style>
</head>
<body>
  <div class="card">
    <p style="font-size:16px;font-weight:bold;margin:0 0 6px;">Opening WhatsApp...</p>
    <p style="font-size:12px;color:#64748b;margin:0;">Connecting you directly to WhatsApp...</p>
    <a href="${url}" class="btn">Open WhatsApp</a>
  </div>
  <script>
    window.location.replace(${JSON.stringify(url)});
  </script>
</body>
</html>`);
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      await this.invoiceService.deleteInvoice(req.params.id);
      if (req.xhr || req.headers.accept?.includes('json')) {
        return this.jsonOk(res, {}, 'Invoice deleted successfully.');
      }
      return this.redirectWithToast(res, '/invoices', 'success', 'Invoice deleted successfully.');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = InvoiceController;
