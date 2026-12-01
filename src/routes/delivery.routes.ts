import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const InvoiceValidator = require('../validators/InvoiceValidator');

export class DeliveryRouter {
  static create(deliveryController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    router.get('/', deliveryController.list);
    router.post(
      '/ready',
      ValidationMiddleware.validate(InvoiceValidator.deliveryStatusSchema),
      deliveryController.updateReadyStatus
    );
    router.post(
      '/delivered',
      ValidationMiddleware.validate(InvoiceValidator.deliveryStatusSchema),
      deliveryController.updateDeliveredStatus
    );

    return router;
  }
}

module.exports = DeliveryRouter;
