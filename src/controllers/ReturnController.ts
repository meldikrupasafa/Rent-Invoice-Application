import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class ReturnController extends BaseController {
  private returnService: any;
  private whatsAppService: any;

  constructor(returnService: any, whatsAppService: any) {
    super();
    this.returnService = returnService;
    this.whatsAppService = whatsAppService;
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const status = (req.query.status as string) || 'pending';
      const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
      const { startDate, endDate } = DateFormatter.resolveFilterDates(
        req.query.startDate,
        req.query.endDate
      );

      const data = await this.returnService.getReturnList({ status, startDate, endDate, search });

      this.renderView(res, 'pages/returns/list', {
        title: 'Return List',
        items: data.items,
        summary: data.summary,
        currentStatus: status,
        startDate,
        endDate,
        search,
        whatsAppService: this.whatsAppService,
        CurrencyFormatter,
        DateFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async updateReturnedStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const {
        itemId,
        returnDate,
        returnedQty,
        remarks,
        sendWhatsApp,
        currentStatus = 'all'
      } = req.body;
      const result = await this.returnService.markItemReturned(itemId, {
        returnDate,
        returnedQty,
        remarks,
        sendWhatsApp
      });

      if (req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest') {
        return res.json({
          success: true,
          message: 'Returned successfully!',
          whatsappUrl: result.whatsappUrl
        });
      }

      const redirectPath = `/returns?status=${encodeURIComponent((currentStatus as string) || 'all')}`;
      return this.redirectWithToast(res, redirectPath, 'success', 'Returned successfully');
    } catch (err) {
      next(err);
    }
  }

  async refundDeposit(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { invoiceId, refundAmount, paymentMode, notes } = req.body;
      await this.returnService.refundSecurityDeposit(invoiceId, refundAmount, paymentMode, notes);
      return this.redirectWithToast(res, '/returns', 'success', 'Deposit refunded successfully!');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ReturnController;
