import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class DeliveryController extends BaseController {
  private deliveryService: any;
  private whatsAppService: any;

  constructor(deliveryService: any, whatsAppService: any) {
    super();
    this.deliveryService = deliveryService;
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

      const data = await this.deliveryService.getDeliveryList({
        status,
        startDate,
        endDate,
        search
      });

      this.renderView(res, 'pages/deliveries/list', {
        title: 'Delivery (PickUp) List',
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

  async updateReadyStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { itemId, date, remarks, sendWhatsApp, currentStatus = 'all' } = req.body;
      const result = await this.deliveryService.markItemReady(itemId, {
        date,
        remarks,
        sendWhatsApp
      });

      if (req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest') {
        return res.json({
          success: true,
          message: 'Item marked as Ready!',
          whatsappUrl: result.whatsappUrl
        });
      }

      const redirectPath = `/deliveries?status=${encodeURIComponent((currentStatus as string) || 'all')}`;
      return this.redirectWithToast(res, redirectPath, 'success', 'Item marked as Ready!');
    } catch (err) {
      next(err);
    }
  }

  async updateDeliveredStatus(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { itemId, date, startKm, remarks, sendWhatsApp, currentStatus = 'all' } = req.body;
      const result = await this.deliveryService.markItemDelivered(itemId, {
        date,
        startKm,
        remarks,
        sendWhatsApp
      });

      if (req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest') {
        return res.json({
          success: true,
          message: 'Delivered successfully!',
          whatsappUrl: result.whatsappUrl
        });
      }

      const redirectPath = `/deliveries?status=${encodeURIComponent((currentStatus as string) || 'all')}`;
      return this.redirectWithToast(res, redirectPath, 'success', 'Delivered successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = DeliveryController;
