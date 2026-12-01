import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class ExpenseController extends BaseController {
  private expenseService: any;

  constructor(expenseService: any) {
    super();
    this.expenseService = expenseService;
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { startDate, endDate } = req.query;
      const expenses = await this.expenseService.getAllExpenses(startDate, endDate);
      const totalExpense = expenses.reduce(
        (sum: number, e: any) => sum + parseFloat(e.amount || 0),
        0
      );

      this.renderView(res, 'pages/expenses/list', {
        title: 'Expenses',
        expenses,
        totalExpense,
        startDate: (startDate as string) || '',
        endDate: (endDate as string) || '',
        CurrencyFormatter,
        DateFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const receiptUrl = (req as any).processedFileUrl || null;
      const expense = await this.expenseService.createExpense(req.body, receiptUrl);
      if (
        req.xhr ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        req.headers.accept?.includes('json')
      ) {
        return this.jsonCreated(
          res,
          { expense, redirectUrl: '/expenses' },
          'Expense recorded successfully!'
        );
      }
      return this.redirectWithToast(res, '/expenses', 'success', 'Expense recorded successfully!');
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const receiptUrl = (req as any).processedFileUrl || null;
      await this.expenseService.updateExpense(req.params.id, req.body, receiptUrl);
      if (
        req.xhr ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        req.headers.accept?.includes('json')
      ) {
        return this.jsonOk(res, {}, 'Expense updated successfully!');
      }
      return this.redirectWithToast(res, '/expenses', 'success', 'Expense updated successfully!');
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      await this.expenseService.deleteExpense(req.params.id);
      if (
        req.xhr ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        req.headers.accept?.includes('json')
      ) {
        return this.jsonOk(res, {}, 'Expense deleted successfully!');
      }
      return this.redirectWithToast(res, '/expenses', 'success', 'Expense deleted successfully!');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ExpenseController;
