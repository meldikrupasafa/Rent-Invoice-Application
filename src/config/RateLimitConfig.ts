import rateLimit, { RateLimitRequestHandler, Options } from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';

export class RateLimitConfig {
  static getApiLimiter(): RateLimitRequestHandler {
    return rateLimit({
      windowMs: 1 * 60 * 1000, // 1 minute
      max: 180, // Limit each IP to 180 requests per window
      standardHeaders: true,
      legacyHeaders: false,
      validate: {
        xForwardedForHeader: false,
        trustProxy: false
      },
      message: {
        success: false,
        message: 'Too many requests from this device, please try again in a minute.'
      }
    });
  }

  static getAuthLimiter(): RateLimitRequestHandler {
    return rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 15,
      standardHeaders: true,
      legacyHeaders: false,
      validate: {
        xForwardedForHeader: false,
        trustProxy: false
      },
      handler: (req: Request, res: Response, _next: NextFunction, options: Options) => {
        const isApi =
          req.xhr ||
          req.headers['x-requested-with'] === 'XMLHttpRequest' ||
          req.headers.accept?.includes('json');
        if (isApi) {
          return res.status(options.statusCode).json({
            success: false,
            message: 'Too many login attempts, please try again in 15 minutes.'
          });
        }
        if (req.session) {
          req.session.toast = {
            type: 'error',
            message: 'Too many login attempts. Please wait 15 minutes before trying again.'
          };
          return req.session.save(() => res.redirect('/auth/login'));
        }
        return res.status(options.statusCode).redirect('/auth/login');
      }
    });
  }

  static getPdfLimiter(): RateLimitRequestHandler {
    return rateLimit({
      windowMs: 1 * 60 * 1000,
      max: 30, // Limit PDF generation to prevent CPU overload
      standardHeaders: true,
      legacyHeaders: false,
      validate: {
        xForwardedForHeader: false,
        trustProxy: false
      },
      message: {
        success: false,
        message: 'PDF generation rate limit reached. Please wait a moment.'
      }
    });
  }
}

module.exports = RateLimitConfig;
