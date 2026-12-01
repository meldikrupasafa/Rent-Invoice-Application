import helmet from 'helmet';
import cors from 'cors';
import { RequestHandler } from 'express';

export class SecurityConfig {
  static getHelmetMiddleware(): RequestHandler {
    return helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'", // Required for dynamic EJS inline scripts, QR code canvas, and chart renderers
            'https://cdn.jsdelivr.net',
            'https://unpkg.com'
          ],
          scriptSrcAttr: ["'unsafe-inline'"],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://fonts.googleapis.com',
            'https://cdn.jsdelivr.net'
          ],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: ["'self'", 'https:'],
          mediaSrc: ["'self'", 'blob:'],
          objectSrc: ["'none'"],
          formAction: ["'self'", 'https://wa.me', 'https://api.whatsapp.com'],
          upgradeInsecureRequests: []
        }
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'same-origin' }
    });
  }

  static getCorsMiddleware(): RequestHandler {
    return cors({
      origin: true,
      credentials: true
    });
  }
}

module.exports = SecurityConfig;
