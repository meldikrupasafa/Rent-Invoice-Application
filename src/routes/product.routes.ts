import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const UploadMiddleware = require('../middlewares/UploadMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const ProductValidator = require('../validators/ProductValidator');

export class ProductRouter {
  static create(productController: any): Router {
    const router = Router();
    router.use(AuthMiddleware.requireAuth);

    const productUpload = UploadMiddleware.getMulter('products', 4);

    router.get('/', productController.list);
    router.get('/new', productController.showCreateForm);
    router.post(
      '/new',
      productUpload.array('photos'),
      ValidationMiddleware.validate(ProductValidator.createSchema),
      productController.create
    );
    router.get('/edit/:id', productController.showEditForm);
    router.post(
      '/edit/:id',
      productUpload.array('photos'),
      ValidationMiddleware.validate(ProductValidator.createSchema),
      productController.update
    );
    router.post('/delete/:id', productController.delete);
    router.get('/check-available', productController.checkAvailabilityView);
    router.get('/available-list', productController.availableListView);

    return router;
  }
}

module.exports = ProductRouter;
