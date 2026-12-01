import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';

export class SettingsController extends BaseController {
  private businessRepo: any;

  constructor(businessProfileRepository: any) {
    super();
    this.businessRepo = businessProfileRepository;
  }

  async index(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const business = await this.businessRepo.getProfile();
      this.renderView(res, 'pages/settings/index', {
        title: 'Settings - Meldi Krupa Safa',
        business
      });
    } catch (err) {
      next(err);
    }
  }

  async updateBusinessProfile(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const business = await this.businessRepo.getProfile();
      const logoPath = '/assets/logo.jpg';

      await this.businessRepo.update(business.id, {
        ...req.body,
        logoPath
      });

      return this.redirectWithToast(
        res,
        '/settings',
        'success',
        'Business profile updated successfully!'
      );
    } catch (err) {
      next(err);
    }
  }
}

module.exports = SettingsController;
