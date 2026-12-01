import { Router } from 'express';
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const AuthValidator = require('../validators/AuthValidator');
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const RateLimitMiddleware = require('../middlewares/RateLimitMiddleware');

export class AuthRouter {
  static create(authController: any): Router {
    const router = Router();

    router.get('/login', AuthMiddleware.redirectIfAuth, authController.showLogin);
    router.post(
      '/login',
      RateLimitMiddleware.auth,
      AuthMiddleware.redirectIfAuth,
      ValidationMiddleware.validate(AuthValidator.loginSchema),
      authController.login
    );
    router.get('/me', AuthMiddleware.requireAuth, authController.me);
    router.get('/logout', authController.logout);
    router.post('/logout', authController.logout);

    return router;
  }
}

module.exports = AuthRouter;
