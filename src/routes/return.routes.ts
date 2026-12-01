import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const InvoiceValidator = require('../validators/InvoiceValidator');

export class ReturnRouter {
  static create(returnController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    router.get('/', returnController.list);
    router.post(
      '/returned',
      ValidationMiddleware.validate(InvoiceValidator.returnStatusSchema),
      returnController.updateReturnedStatus
    );
    router.post('/refund-deposit', returnController.refundDeposit);

    return router;
  }
}

module.exports = ReturnRouter;
