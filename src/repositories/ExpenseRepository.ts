import { Op } from 'sequelize';
import { BaseRepository } from './BaseRepository';

export class ExpenseRepository extends BaseRepository<any> {
  async getExpensesByDateRange(startDate?: string | Date, endDate?: string | Date): Promise<any[]> {
    const filter: any = {};
    if (startDate && endDate) {
      filter.expenseDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    return this.findAll(filter, { order: [['expenseDate', 'DESC']] });
  }

  async getTotalExpense(startDate?: string | Date, endDate?: string | Date): Promise<number> {
    const filter: any = {};
    if (startDate && endDate) {
      filter.expenseDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }
    const expenses = await this.findAll(filter, { attributes: ['amount'] });
    return expenses.reduce((sum, exp: any) => sum + parseFloat(exp.amount || 0), 0);
  }
}

module.exports = ExpenseRepository;
