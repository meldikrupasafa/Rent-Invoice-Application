import { Op } from 'sequelize';
import { BaseService } from './BaseService';

export class DashboardService extends BaseService<any> {
  private invoiceRepo: any;
  private receiptRepo: any;
  private expenseRepo: any;

  constructor(invoiceRepository: any, receiptRepository: any, expenseRepository: any) {
    super(invoiceRepository);
    this.invoiceRepo = invoiceRepository;
    this.receiptRepo = receiptRepository;
    this.expenseRepo = expenseRepository;
  }

  getDateRangeForPeriod(period: string = 'today'): { startDate: Date; endDate: Date } {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    switch (period.toLowerCase()) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'yesterday':
        startDate.setDate(now.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setDate(now.getDate() - 1);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'this_week':
      case 'this week': {
        const day = now.getDay() || 7;
        startDate.setDate(now.getDate() - day + 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      }
      case 'last_week':
      case 'last week': {
        const day = now.getDay() || 7;
        startDate.setDate(now.getDate() - day - 6);
        startDate.setHours(0, 0, 0, 0);
        endDate.setDate(now.getDate() - day);
        endDate.setHours(23, 59, 59, 999);
        break;
      }
      case 'this_month':
      case 'this month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      case 'last_month':
      case 'last month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        break;
      case 'this_year':
      case 'this year':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        break;
      case 'last_year':
      case 'last year':
        startDate = new Date(now.getFullYear() - 1, 0, 1);
        endDate = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
        break;
      case 'all':
      default:
        startDate = new Date('2020-01-01');
        endDate = new Date('2035-12-31');
        break;
    }

    return { startDate, endDate };
  }

  async getMetrics(period: string = 'today'): Promise<any> {
    const { startDate, endDate } = this.getDateRangeForPeriod(period);

    const dateFilter = {
      [Op.between]: [startDate, endDate]
    };

    // 1. Invoices in period
    const invoices = await this.invoiceRepo.findAll({
      entryDate: dateFilter
    });

    // 2. Receipts in period
    const receipts = await this.receiptRepo.findAll({
      entryDate: dateFilter
    });

    // 3. Expenses in period
    const expenses = await this.expenseRepo.findAll({
      expenseDate: dateFilter
    });

    // Compute Cash in Hand
    let cashInHand = 0;
    let bankAc = 0;
    let income = 0;
    let totalExpense = 0;

    // Advances from Invoices
    for (const inv of invoices) {
      const adv = parseFloat(inv.advanceAmount || 0);
      income += parseFloat(inv.totalAmount || 0);
      if (inv.paymentMode === 'CASH IN HAND') {
        cashInHand += adv;
      } else if (
        inv.paymentMode === 'BANK AC' ||
        inv.paymentMode === 'UPI' ||
        inv.paymentMode === 'RAZORPAY'
      ) {
        bankAc += adv;
      }
    }

    // Receipts collected
    for (const rec of receipts) {
      const recAmt = parseFloat(rec.receivedAmount || 0);
      if (rec.paymentMode === 'CASH IN HAND') {
        cashInHand += recAmt;
      } else if (rec.paymentMode === 'BANK AC' || rec.paymentMode === 'UPI') {
        bankAc += recAmt;
      }
    }

    // Expenses subtracted
    for (const exp of expenses) {
      const expAmt = parseFloat(exp.amount || 0);
      totalExpense += expAmt;
      if (exp.paymentMode === 'CASH IN HAND') {
        cashInHand = Math.max(0, cashInHand - expAmt);
      } else if (exp.paymentMode === 'BANK AC') {
        bankAc = Math.max(0, bankAc - expAmt);
      }
    }

    return {
      period,
      cashInHand: Math.round(cashInHand),
      bankAc: Math.round(bankAc),
      expense: Math.round(totalExpense),
      income: Math.round(income)
    };
  }
}

module.exports = DashboardService;
