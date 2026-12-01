import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodSchema } from 'zod';
const { ValidationError } = require('../utils/AppError');

export class ValidationMiddleware {
  static validate(zodSchema: ZodSchema<any>): RequestHandler {
    return async (req: Request, _res: Response, next: NextFunction) => {
      try {
        const parsed = await zodSchema.parseAsync({
          body: req.body,
          query: req.query,
          params: req.params
        });
        if (parsed.body) req.body = parsed.body;
        if (parsed.query) req.query = parsed.query;
        if (parsed.params) req.params = parsed.params;
        next();
      } catch (err: any) {
        if (err.errors) {
          const formatted = err.errors.map((e: any) => ({
            field: e.path.join('.').replace(/^(body|query|params)\./, ''),
            message: e.message
          }));
          return next(new ValidationError('Invalid input data', formatted));
        }
        next(err);
      }
    };
  }
}

module.exports = ValidationMiddleware;
