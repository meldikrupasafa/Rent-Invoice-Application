import { z } from 'zod';

export class InvoiceValidator {
  static createSchema = z.object({
    body: z.object({
      customerId: z.string().uuid('Customer is required'),
      entryDate: z.string().optional(),
      invoiceType: z.enum(['rent', 'sale']).default('rent'),
      items: z
        .string()
        .or(z.array(z.any()))
        .transform((val) => {
          let parsed = val;
          if (typeof val === 'string') {
            try {
              parsed = JSON.parse(val);
            } catch (_e) {
              parsed = [];
            }
          }
          if (!Array.isArray(parsed)) return [];
          return parsed.map((item: any) => ({
            ...item,
            productId:
              item.productId && String(item.productId).trim() !== '' ? item.productId : null,
            quantity: Math.max(1, parseInt(item.quantity) || 1),
            rate: Math.max(0, parseFloat(item.rate) || 0)
          }));
        })
        .refine(
          (items) => {
            if (!Array.isArray(items) || items.length === 0) return true;
            for (const item of items) {
              if (item.deliveryDateTime && item.returnDateTime) {
                const d = new Date(item.deliveryDateTime);
                const r = new Date(item.returnDateTime);
                if (!isNaN(d.getTime()) && !isNaN(r.getTime()) && r <= d) {
                  return false;
                }
              }
            }
            return true;
          },
          {
            message: 'Return Date & Time must be after Delivery Date & Time for all items'
          }
        ),
      discountType: z.enum(['fixed', 'percentage']).default('fixed'),
      discountValue: z.coerce.number().min(0, 'Discount cannot be negative').default(0),
      advanceAmount: z.coerce.number().min(0, 'Advance amount cannot be negative').default(0),
      paymentMode: z.enum(['CASH IN HAND', 'BANK AC', 'RAZORPAY', 'UPI']).default('CASH IN HAND'),
      depositAmount: z.coerce.number().min(0, 'Deposit cannot be negative').default(0),
      depositReceived: z.coerce.number().min(0, 'Deposit received cannot be negative').default(0),
      notes: z.string().optional().nullable()
    })
  });

  static deliveryStatusSchema = z.object({
    body: z.object({
      itemId: z.string().uuid(),
      status: z.enum(['ready', 'delivered']),
      date: z.string().optional(),
      remarks: z.string().optional().nullable(),
      startKm: z.coerce.number().int().min(0).optional().default(0),
      currentStatus: z.string().optional().default('all'),
      sendWhatsApp: z.preprocess(
        (val) => val === 'on' || val === true || val === 'true',
        z.boolean().default(false)
      )
    })
  });

  static returnStatusSchema = z.object({
    body: z.object({
      itemId: z.string().uuid(),
      returnDate: z.string().optional(),
      returnedQty: z.coerce.number().int().min(1).default(1),
      remarks: z.string().optional().nullable(),
      currentStatus: z.string().optional().default('all'),
      sendWhatsApp: z.preprocess(
        (val) => val === 'on' || val === true || val === 'true',
        z.boolean().default(false)
      )
    })
  });
}

export type CreateInvoiceInput = z.infer<typeof InvoiceValidator.createSchema>['body'];
export type DeliveryStatusInput = z.infer<typeof InvoiceValidator.deliveryStatusSchema>['body'];
export type ReturnStatusInput = z.infer<typeof InvoiceValidator.returnStatusSchema>['body'];

module.exports = InvoiceValidator;
