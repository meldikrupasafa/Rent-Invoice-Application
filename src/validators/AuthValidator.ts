import { z } from 'zod';

export class AuthValidator {
  static loginSchema = z.object({
    body: z.object({
      email: z.string().email('Please enter a valid email address'),
      password: z.string().min(6, 'Password must be at least 6 characters'),
      remember: z.preprocess(
        (val) => val === 'on' || val === true || val === 'true',
        z.boolean().default(false)
      )
    })
  });
}

export type LoginInput = z.infer<typeof AuthValidator.loginSchema>['body'];

module.exports = AuthValidator;
