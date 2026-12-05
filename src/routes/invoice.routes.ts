import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');
const ValidationMiddleware = require('../middlewares/ValidationMiddleware');
const InvoiceValidator = require('../validators/InvoiceValidator');
const RateLimitMiddleware = require('../middlewares/RateLimitMiddleware');

export class InvoiceRouter {
  static create(invoiceController: any): Router {
    const router = Router();

    router.get('/pdf/:id', RateLimitMiddleware.pdf, invoiceController.downloadPdf);
    router.get('/print-html/:id', invoiceController.printHtml);

    router.use(AuthMiddleware.requireAuth);

    router.get('/', invoiceController.list);
    router.get('/new', invoiceController.showCreateForm);
    router.post(
      '/new',
      ValidationMiddleware.validate(InvoiceValidator.createSchema),
      invoiceController.create
    );
    router.get('/edit/:id', invoiceController.showEditForm);
    router.post(
      '/edit/:id',
      ValidationMiddleware.validate(InvoiceValidator.createSchema),
      invoiceController.update
    );
    router.get('/view/:id', invoiceController.view);
    router.post('/delete/:id', invoiceController.delete);
    router.get('/whatsapp/:id', invoiceController.shareOnWhatsApp);

    return router;
  }
}

module.exports = InvoiceRouter;
