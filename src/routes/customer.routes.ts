import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const UploadMiddleware = require('../middlewares/UploadMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const CustomerValidator = require('../validators/CustomerValidator');

export class CustomerRouter {
  static create(customerController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    const customerUpload = UploadMiddleware.getMulter('customers', 4);

    router.get('/', customerController.list);
    router.get('/new', customerController.showCreateForm);
    router.post(
      '/new',
      customerUpload.array('photos'),
      ValidationMiddleware.validate(CustomerValidator.createSchema),
      customerController.create
    );
    router.get('/view/:id', customerController.details);
    router.get('/edit/:id', customerController.showEditForm);
    router.post(
      '/edit/:id',
      customerUpload.array('photos'),
      ValidationMiddleware.validate(CustomerValidator.updateSchema),
      customerController.update
    );
    router.post('/delete/:id', customerController.delete);

    return router;
  }
}

module.exports = CustomerRouter;
