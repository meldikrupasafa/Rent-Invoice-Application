import { z } from 'zod';

export class CustomerValidator {
  static createSchema = z.object({
    body: z.object({
      fullName: z.string().min(2, 'Customer name is required').trim(),
      mobilePrimary: z.string().min(10, 'Valid primary mobile number required').trim(),
      mobileSecondary: z.string().optional().nullable(),
      whatsappNo: z.string().optional().nullable(),
      billingAddress: z.string().optional().nullable(),
      shippingAddress: z.string().optional().nullable(),
      gstNumber: z.string().optional().nullable(),
      upiId: z.string().optional().nullable(),
      saveToContacts: z.preprocess(
        (val) => val === 'on' || val === true || val === 'true',
        z.boolean().default(true)
      ),
      notes: z.string().optional().nullable(),
      existingPhotos: z.union([z.string(), z.array(z.string())]).optional()
    })
  });

  static updateSchema = z.object({
    body: z.object({
      fullName: z.string().min(2, 'Customer name is required').trim(),
      mobilePrimary: z.string().min(10, 'Valid primary mobile number required').trim(),
      mobileSecondary: z.string().optional().nullable(),
      whatsappNo: z.string().optional().nullable(),
      billingAddress: z.string().optional().nullable(),
      shippingAddress: z.string().optional().nullable(),
      gstNumber: z.string().optional().nullable(),
      upiId: z.string().optional().nullable(),
      saveToContacts: z.preprocess(
        (val) => val === 'on' || val === true || val === 'true',
        z.boolean().default(true)
      ),
      notes: z.string().optional().nullable(),
      existingPhotos: z.union([z.string(), z.array(z.string())]).optional()
    })
  });
}

export type CreateCustomerInput = z.infer<typeof CustomerValidator.createSchema>['body'];
export type UpdateCustomerInput = z.infer<typeof CustomerValidator.updateSchema>['body'];

module.exports = CustomerValidator;
