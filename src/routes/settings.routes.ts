import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');

export class SettingsRouter {
  static create(settingsController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    router.get('/', settingsController.index);
    router.post('/business-profile', settingsController.updateBusinessProfile);

    return router;
  }
}

module.exports = SettingsRouter;
