import { BaseService } from './BaseService';

export class ExpenseService extends BaseService<any> {
  private expenseRepo: any;

  constructor(expenseRepository: any) {
    super(expenseRepository);
    this.expenseRepo = expenseRepository;
  }

  async getAllExpenses(startDate?: string | Date, endDate?: string | Date): Promise<any[]> {
    return this.expenseRepo.getExpensesByDateRange(startDate, endDate);
  }

  async createExpense(expenseData: any, receiptUrl: string | null = null): Promise<any> {
    return this.expenseRepo.create({
      ...expenseData,
      receiptUrl
    });
  }

  async updateExpense(
    id: string,
    expenseData: any,
    receiptUrl: string | null = null
  ): Promise<any> {
    const expense = await this.expenseRepo.findById(id);
    if (!expense) {
      throw new Error('Expense not found');
    }
    const payload = { ...expenseData };
    if (receiptUrl) payload.receiptUrl = receiptUrl;
    return this.expenseRepo.update(id, payload);
  }

  async deleteExpense(id: string): Promise<any> {
    const expense = await this.expenseRepo.findById(id);
    if (!expense) {
      throw new Error('Expense not found');
    }
    return this.expenseRepo.delete(id);
  }
}

module.exports = ExpenseService;
