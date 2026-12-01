import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');

export class DashboardRouter {
  static create(dashboardController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    router.get('/', dashboardController.index);
    return router;
  }
}

module.exports = DashboardRouter;
