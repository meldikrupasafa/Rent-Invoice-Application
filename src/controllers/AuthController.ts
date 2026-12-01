import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const JwtService = require('../services/JwtService');

export class AuthController extends BaseController {
  private authService: any;

  constructor(authService: any) {
    super();
    this.authService = authService;
  }

  showLogin(_req: Request, res: Response): void {
    this.renderView(res, 'pages/auth/login', {
      title: 'Login - Meldi Krupa Safa'
    });
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { email, password, remember } = req.body;
      const isRemember = remember === 'on' || remember === true || remember === 'true';

      const { user, token } = await this.authService.login(email, password, isRemember);

      // Set signed JWT inside an HTTP-only cookie for SSR/PWA navigation
      res.cookie(JwtService.COOKIE_NAME, token, JwtService.getCookieOptions(req, isRemember));

      // Support JSON/API clients returning Bearer JWT token directly
      const isApiCall =
        req.xhr ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        req.headers.accept?.includes('json');

      if (isApiCall) {
        return this.jsonOk(
          res,
          {
            token,
            tokenType: 'Bearer',
            expiresIn: isRemember ? '15d' : '1d',
            user
          },
          `Welcome back, ${user.fullName}!`
        );
      }

      return this.redirectWithToast(
        res,
        '/dashboard',
        'success',
        `Welcome back, ${user.fullName}!`
      );
    } catch (err) {
      next(err);
    }
  }

  me(req: Request, res: Response): Response {
    return this.jsonOk(res, { user: req.user || null }, 'Authenticated user profile');
  }

  logout(req: Request, res: Response): void {
    res.clearCookie(JwtService.COOKIE_NAME, { path: '/' });

    const isApiCall =
      req.xhr ||
      req.headers['x-requested-with'] === 'XMLHttpRequest' ||
      req.headers.accept?.includes('json');

    const finishLogout = () => {
      res.clearCookie('connect.sid');
      if (isApiCall) {
        this.jsonOk(res, {}, 'Logged out successfully.');
        return;
      }
      res.redirect('/auth/login');
    };

    if (req.session) {
      req.session.destroy(finishLogout);
    } else {
      finishLogout();
    }
  }
}

module.exports = AuthController;
