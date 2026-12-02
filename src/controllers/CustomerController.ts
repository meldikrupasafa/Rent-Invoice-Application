import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class CustomerController extends BaseController {
  private customerService: any;

  constructor(customerService: any) {
    super();
    this.customerService = customerService;
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const search = (req.query.search as string) || '';
      const customers = await this.customerService.searchCustomers(search);

      this.renderView(res, 'pages/customers/list', {
        title: 'Account / Register',
        customers,
        search,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  showCreateForm(req: Request, res: Response): void {
    this.renderView(res, 'pages/customers/form', {
      title: 'Account Entry',
      customer: null
    });
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const photoUrls = (req as any).processedFileUrls || [];
      const customer = await this.customerService.createCustomer(req.body, photoUrls);

      if (this.wantsJson(req)) {
        return this.jsonCreated(res, customer, 'Customer saved successfully!');
      }

      return this.redirectWithToast(res, '/customers', 'success', 'Customer saved successfully!');
    } catch (err) {
      next(err);
    }
  }

  async details(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const customer = await this.customerService.getCustomerWithHistory(req.params.id);
      if (!customer)
        return this.redirectWithToast(res, '/customers', 'error', 'Customer not found.');

      this.renderView(res, 'pages/customers/details', {
        title: customer.fullName,
        customer,
        CurrencyFormatter,
        DateFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async showEditForm(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const customer = await this.customerService.getCustomerById(req.params.id);
      if (!customer)
        return this.redirectWithToast(res, '/customers', 'error', 'Customer not found.');

      this.renderView(res, 'pages/customers/form', {
        title: 'Edit Account - ' + customer.fullName,
        customer
      });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const newPhotoUrls = (req as any).processedFileUrls || [];
      await this.customerService.updateCustomer(req.params.id, req.body, newPhotoUrls);

      if (this.wantsJson(req)) {
        return this.jsonOk(res, { redirectUrl: '/customers' }, 'Customer updated successfully!');
      }

      return this.redirectWithToast(res, '/customers', 'success', 'Customer updated successfully!');
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      await this.customerService.deleteCustomer(req.params.id);
      if (req.xhr || req.headers.accept?.includes('json')) {
        return this.jsonOk(res, {}, 'Customer deleted successfully.');
      }
      return this.redirectWithToast(res, '/customers', 'success', 'Customer deleted successfully.');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = CustomerController;
