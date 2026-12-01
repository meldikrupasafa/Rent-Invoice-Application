import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const ReceiptValidator = require('../validators/ReceiptValidator');

export class ReceiptRouter {
  static create(receiptController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    router.get('/new', receiptController.showCreateForm);
    router.post(
      '/new',
      ValidationMiddleware.validate(ReceiptValidator.createSchema),
      receiptController.create
    );

    return router;
  }
}

module.exports = ReceiptRouter;
