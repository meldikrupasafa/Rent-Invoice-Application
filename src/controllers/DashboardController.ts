import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');

export class DashboardController extends BaseController {
  private dashboardService: any;
  private businessRepo: any;

  constructor(dashboardService: any, businessProfileRepository: any) {
    super();
    this.dashboardService = dashboardService;
    this.businessRepo = businessProfileRepository;
  }

  async index(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const period = (req.query.period as string) || 'today';
      const metrics = await this.dashboardService.getMetrics(period);
      const business = await this.businessRepo.getProfile();

      this.renderView(res, 'pages/dashboard/index', {
        title: 'Dashboard - Rent Invoice',
        metrics,
        currentPeriod: period,
        business,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = DashboardController;
