import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const UploadMiddleware = require('../middlewares/UploadMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const ExpenseValidator = require('../validators/ExpenseValidator');

export class ExpenseRouter {
  static create(expenseController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    const expenseUpload = UploadMiddleware.getMulter('expenses', 1);

    router.get('/', expenseController.list);
    router.post(
      '/new',
      expenseUpload.single('receipt'),
      ValidationMiddleware.validate(ExpenseValidator.createSchema),
      expenseController.create
    );
    router.post(
      '/edit/:id',
      expenseUpload.single('receipt'),
      ValidationMiddleware.validate(ExpenseValidator.createSchema),
      expenseController.update
    );
    router.post('/delete/:id', expenseController.delete);

    return router;
  }
}

module.exports = ExpenseRouter;
