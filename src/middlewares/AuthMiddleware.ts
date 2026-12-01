import { Request, Response, NextFunction } from 'express';
const JwtService = require('../services/JwtService');

export class AuthMiddleware {
  static attachUser(req: Request, res: Response, next: NextFunction): void {
    const token = JwtService.extractToken(req);
    const verifiedUser = token ? JwtService.verifyToken(token) : null;

    req.user = verifiedUser;
    res.locals.user = verifiedUser;
    res.locals.currentPath = req.path;
    res.locals.toast = req.session && req.session.toast ? req.session.toast : null;
    res.locals.formDraft = req.session && req.session.formDraft ? req.session.formDraft : null;

    if (req.session) {
      delete req.session.toast;
      delete req.session.formDraft;
    }
    next();
  }

  static requireAuth(req: Request, res: Response, next: NextFunction): void {
    if (req.user) {
      return next();
    }

    // Clear invalid or expired JWT cookie if present
    if (req.cookies?.[JwtService.COOKIE_NAME]) {
      res.clearCookie(JwtService.COOKIE_NAME, { path: '/' });
    }

    // For AJAX/API calls
    if (
      req.xhr ||
      req.headers['x-requested-with'] === 'XMLHttpRequest' ||
      req.headers.accept?.includes('json') ||
      req.path.startsWith('/api/')
    ) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized: Valid JWT token required. Please log in to continue.'
      });
      return;
    }

    if (req.session) {
      req.session.toast = { type: 'error', message: 'Please log in to access this page.' };
      req.session.save(() => {
        res.redirect('/auth/login');
      });
      return;
    }
    res.redirect('/auth/login');
  }

  static redirectIfAuth(req: Request, res: Response, next: NextFunction): void {
    if (req.user) {
      res.redirect('/dashboard');
      return;
    }
    next();
  }
}

module.exports = AuthMiddleware;
