import { Request, Response, NextFunction } from 'express';

export class ErrorHandlerMiddleware {
  static handle(err: any, req: Request, res: Response, _next: NextFunction): void {
    console.error('⚠️ [ErrorHandler]:', err);

    let statusCode = err.statusCode || 500;
    let message = err.message || 'An unexpected internal error occurred';
    let errors = err.errors || [];

    // Handle Sequelize validation errors
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
      statusCode = 422;
      message = 'Database validation failed';
      errors = err.errors.map((e: any) => ({
        field: e.path,
        message: e.message
      }));
    }

    const isApiRequest =
      req.xhr ||
      req.headers['x-requested-with'] === 'XMLHttpRequest' ||
      req.headers.accept?.includes('json') ||
      req.path.startsWith('/api/') ||
      req.path.startsWith('/invoices/pdf/');

    if (isApiRequest) {
      res.status(statusCode).json({
        success: false,
        message:
          errors.length > 0
            ? `${message}: ${errors.map((e: any) => e.message).join(', ')}`
            : message,
        errors: errors.length ? errors : undefined,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
      });
      return;
    }

    // For standard HTML form requests: set session toast and redirect back to originating form
    if (req.session) {
      const errorMsg =
        errors.length > 0 ? `${message}: ${errors.map((e: any) => e.message).join(', ')}` : message;
      req.session.toast = { type: 'error', message: errorMsg };
      req.session.formDraft = req.body;

      let referer = req.get('Referrer');
      if (!referer || referer.endsWith('/dashboard')) {
        // Smart fallback to the originating form rather than dashboard
        if (req.path.startsWith('/invoices')) {
          referer = '/invoices/new';
        } else if (req.path.startsWith('/customers')) {
          referer = req.params?.id ? `/customers/edit/${req.params.id}` : '/customers/new';
        } else if (req.path.startsWith('/products')) {
          referer = req.params?.id ? `/products/edit/${req.params.id}` : '/products/new';
        } else if (req.path.startsWith('/receipts')) {
          referer = '/receipts/new';
        } else if (req.path.startsWith('/expenses')) {
          referer = '/expenses';
        } else if (req.path.startsWith('/deliveries')) {
          referer = '/deliveries';
        } else if (req.path.startsWith('/returns')) {
          referer = '/returns';
        } else if (req.path.startsWith('/settings')) {
          referer = '/settings';
        } else {
          referer = '/dashboard';
        }
      }
      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save error in ErrorHandlerMiddleware:', saveErr);
        }
        res.redirect(referer);
      });
      return;
    }

    // Fallback: render error page
    res.status(statusCode).render('pages/error', {
      statusCode,
      message,
      errors
    });
  }
}

module.exports = ErrorHandlerMiddleware;
