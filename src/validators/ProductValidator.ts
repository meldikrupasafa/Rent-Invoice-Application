import { z } from 'zod';

export class ProductValidator {
  static createSchema = z.object({
    body: z.object({
      shortCode: z.string().min(1, 'Product short name/code is required').trim(),
      title: z.string().optional().nullable(),
      categoryId: z
        .union([z.string().uuid(), z.literal(''), z.null()])
        .optional()
        .transform((val) => (val && val.trim() !== '' ? val : null)),
      totalStock: z.coerce.number().int().min(1, 'Quantity must be at least 1').default(1),
      unit: z.enum(['PCS', 'MTR', 'BAG', 'BAL', 'BDL', 'BKL', 'Unit']).default('PCS'),
      rentPrice: z.coerce.number().min(0, 'Rent price cannot be negative').default(0),
      salePrice: z.coerce.number().min(0, 'Sale price cannot be negative').default(0),
      description: z.string().optional().nullable(),
      existingPhotos: z.union([z.string(), z.array(z.string())]).optional()
    })
  });

  static availabilityQuerySchema = z.object({
    query: z
      .object({
        productId: z.string().uuid('Valid product ID required'),
        deliveryDate: z.string().min(1, 'Delivery date is required'),
        returnDate: z.string().min(1, 'Return date is required'),
        quantity: z.coerce.number().int().min(1).default(1)
      })
      .refine(
        (data) => {
          const d = new Date(data.deliveryDate);
          const r = new Date(data.returnDate);
          return !isNaN(d.getTime()) && !isNaN(r.getTime()) && r > d;
        },
        {
          message: 'Return date & time must be after delivery date & time',
          path: ['returnDate']
        }
      )
  });
}

export type CreateProductInput = z.infer<typeof ProductValidator.createSchema>['body'];
export type AvailabilityQueryInput = z.infer<
  typeof ProductValidator.availabilityQuerySchema
>['query'];

module.exports = ProductValidator;
