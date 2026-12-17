import { Router } from 'express';
const AuthMiddleware = require('../middlewares/AuthMiddleware');

export class ApiRouter {
  static create(apiController: any, healthHandler?: any): Router {
    const router = Router();

    if (healthHandler) {
      router.get('/health', healthHandler);
    }

    router.use(AuthMiddleware.requireAuth);

    router.get('/availability', apiController.checkAvailability);
    router.get('/customers/:customerId/pending-invoices', apiController.getCustomerPendingInvoices);
    router.get('/customers/:customerId/history', apiController.getCustomerHistory);
    router.get('/upi-qr', apiController.generateUpiQr);
    router.get('/products/search', apiController.searchProducts);
    router.get('/customers/search', apiController.searchCustomers);

    return router;
  }
}

module.exports = ApiRouter;
