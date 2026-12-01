import { z } from 'zod';

export class ReceiptValidator {
  static createSchema = z.object({
    body: z.object({
      customerId: z.string().uuid('Customer is required'),
      invoiceId: z
        .union([z.string().uuid(), z.literal(''), z.null()])
        .optional()
        .transform((val) => (val && val.trim() !== '' ? val : null)),
      receivedAmount: z.coerce.number().min(0.01, 'Received amount must be greater than 0'),
      discountAllowed: z.coerce.number().min(0).default(0),
      paymentMode: z.enum(['CASH IN HAND', 'BANK AC', 'UPI']).default('CASH IN HAND'),
      transactionRef: z.string().optional().nullable(),
      notes: z.string().optional().nullable()
    })
  });
}

export type CreateReceiptInput = z.infer<typeof ReceiptValidator.createSchema>['body'];

module.exports = ReceiptValidator;
