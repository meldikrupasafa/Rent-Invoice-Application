import { z } from 'zod';

export class ExpenseValidator {
  static createSchema = z.object({
    body: z.object({
      title: z.string().min(2, 'Title is required').trim(),
      category: z.string().default('General'),
      amount: z.coerce.number().min(0.01, 'Amount must be greater than 0'),
      paymentMode: z.enum(['CASH IN HAND', 'BANK AC']).default('CASH IN HAND'),
      expenseDate: z.string().optional(),
      notes: z.string().optional().nullable()
    })
  });
}

export type CreateExpenseInput = z.infer<typeof ExpenseValidator.createSchema>['body'];

module.exports = ExpenseValidator;
