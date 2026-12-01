import dotenv from 'dotenv';
dotenv.config();
import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_URL: z.string().url().default('http://localhost:3000'),

  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().default('rent_invoice_db'),
  DB_USER: z.string().default('postgres'),
  DB_PASSWORD: z.string(),
  DB_SSL: z
    .string()
    .optional()
    .transform((val) => val === 'true'),

  SESSION_SECRET: z.string().min(16).default('session_super_secret_key_2026'),
  JWT_SECRET: z.string().min(16).optional(),
  JWT_EXPIRES_IN: z.string().default('15d'),

  STORAGE_PROVIDER: z.enum(['auto', 'r2', 'cloudinary', 'local']).optional().default('auto'),

  R2_ACCOUNT_ID: z.string().optional().default(''),
  R2_ACCESS_KEY_ID: z.string().optional().default(''),
  R2_SECRET_ACCESS_KEY: z.string().optional().default(''),
  R2_BUCKET_NAME: z.string().optional().default(''),
  R2_PUBLIC_URL: z.string().optional().default(''),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER: z.string().optional().default('meldi-krupa-safa'),

  PUPPETEER_EXECUTABLE_PATH: z.string().optional().default(''),

  BUSINESS_NAME: z.string().default(''),
  BUSINESS_ADDRESS: z.string().default(''),
  BUSINESS_PHONE_PRIMARY: z.string().default(''),
  BUSINESS_PHONE_SECONDARY: z.string().default(''),
  BUSINESS_EMAIL: z.string().email().default(''),
  BUSINESS_UPI_ID: z.string().default(''),
  INVOICE_PREFIX: z.string().default('RNT'),
  RECEIPT_PREFIX: z.string().default('RC')
});

export type IEnvConfig = z.infer<typeof envSchema> & {
  company?: {
    name?: string;
  };
};

export class EnvConfig {
  static schema = envSchema;
  private static instance: IEnvConfig;

  static get(): IEnvConfig {
    if (!this.instance) {
      const parsed = this.schema.safeParse(process.env);
      if (!parsed.success) {
        console.error(
          '❌ Environment validation failed:',
          JSON.stringify(parsed.error.format(), null, 2)
        );
        throw new Error('Invalid environment configuration');
      }
      this.instance = Object.freeze(parsed.data);
    }
    return this.instance;
  }
}

(EnvConfig as any).EnvConfig = EnvConfig;
(EnvConfig as any).default = EnvConfig;
module.exports = EnvConfig;
