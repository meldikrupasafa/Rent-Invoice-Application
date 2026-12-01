import { Router } from 'express';
const models = require('../database/models');
const EnvConfig = require('../config/EnvConfig');

// Repositories
const UserRepository = require('../repositories/UserRepository');
const BusinessProfileRepository = require('../repositories/BusinessProfileRepository');
const CategoryRepository = require('../repositories/CategoryRepository');
const ProductRepository = require('../repositories/ProductRepository');
const CustomerRepository = require('../repositories/CustomerRepository');
const InvoiceRepository = require('../repositories/InvoiceRepository');
const ReceiptRepository = require('../repositories/ReceiptRepository');
const DepositRepository = require('../repositories/DepositRepository');
const ExpenseRepository = require('../repositories/ExpenseRepository');

// Services
const AuthService = require('../services/AuthService');
const InventoryService = require('../services/InventoryService');
const ProductService = require('../services/ProductService');
const CustomerService = require('../services/CustomerService');
const InvoiceService = require('../services/InvoiceService');
const DeliveryService = require('../services/DeliveryService');
const ReturnService = require('../services/ReturnService');
const ReceiptService = require('../services/ReceiptService');
const ExpenseService = require('../services/ExpenseService');
const DashboardService = require('../services/DashboardService');
const QrCodeService = require('../services/QrCodeService');
const WhatsAppService = require('../services/WhatsAppService');
const PdfService = require('../services/PdfService');

// Controllers
const AuthController = require('../controllers/AuthController');
const DashboardController = require('../controllers/DashboardController');
const ProductController = require('../controllers/ProductController');
const CustomerController = require('../controllers/CustomerController');
const InvoiceController = require('../controllers/InvoiceController');
const DeliveryController = require('../controllers/DeliveryController');
const ReturnController = require('../controllers/ReturnController');
const ReceiptController = require('../controllers/ReceiptController');
const ExpenseController = require('../controllers/ExpenseController');
const SettingsController = require('../controllers/SettingsController');
const ApiController = require('../controllers/ApiController');

// Routers
const AuthRouter = require('./auth.routes');
const DashboardRouter = require('./dashboard.routes');
const ProductRouter = require('./product.routes');
const CustomerRouter = require('./customer.routes');
const InvoiceRouter = require('./invoice.routes');
const DeliveryRouter = require('./delivery.routes');
const ReturnRouter = require('./return.routes');
const ReceiptRouter = require('./receipt.routes');
const ExpenseRouter = require('./expense.routes');
const SettingsRouter = require('./settings.routes');
const ApiRouter = require('./api.routes');

export class RouterFactory {
  static createMasterRouter(): Router {
    const masterRouter = Router();

    // 1. Instantiate Repositories
    const userRepo = new UserRepository(models.User);
    const businessRepo = new BusinessProfileRepository(models.BusinessProfile);
    const categoryRepo = new CategoryRepository(models.Category);
    const productRepo = new ProductRepository(models.Product);
    const customerRepo = new CustomerRepository(models.Customer);
    const invoiceRepo = new InvoiceRepository(models.Invoice);
    const receiptRepo = new ReceiptRepository(models.Receipt);
    const depositRepo = new DepositRepository(models.Deposit);
    const expenseRepo = new ExpenseRepository(models.Expense);

    // 2. Instantiate Services
    const whatsAppService = new WhatsAppService();
    const qrCodeService = new QrCodeService();
    const pdfService = new PdfService(businessRepo);
    const authService = new AuthService(userRepo);
    const inventoryService = new InventoryService(productRepo, models.InvoiceItem);
    const productService = new ProductService(productRepo, categoryRepo);
    const customerService = new CustomerService(customerRepo);
    const invoiceService = new InvoiceService(
      invoiceRepo,
      models.InvoiceItem,
      productRepo,
      customerRepo,
      inventoryService
    );
    const deliveryService = new DeliveryService(models.InvoiceItem, invoiceRepo, whatsAppService);
    const returnService = new ReturnService(
      models.InvoiceItem,
      invoiceRepo,
      depositRepo,
      whatsAppService
    );
    const receiptService = new ReceiptService(receiptRepo, invoiceRepo, customerRepo);
    const expenseService = new ExpenseService(expenseRepo);
    const dashboardService = new DashboardService(invoiceRepo, receiptRepo, expenseRepo);

    // 3. Instantiate Controllers
    const authController = new AuthController(authService);
    const dashboardController = new DashboardController(dashboardService, businessRepo);
    const productController = new ProductController(
      productService,
      categoryRepo,
      inventoryService,
      whatsAppService
    );
    const customerController = new CustomerController(customerService);
    const invoiceController = new InvoiceController(
      invoiceService,
      customerService,
      productService,
      pdfService,
      whatsAppService,
      qrCodeService
    );
    const deliveryController = new DeliveryController(deliveryService, whatsAppService);
    const returnController = new ReturnController(returnService, whatsAppService);
    const receiptController = new ReceiptController(
      receiptService,
      customerService,
      qrCodeService,
      businessRepo
    );
    const expenseController = new ExpenseController(expenseService);
    const settingsController = new SettingsController(businessRepo);
    const apiController = new ApiController(
      inventoryService,
      receiptService,
      qrCodeService,
      productService,
      customerService
    );

    // 4. Health Check Route Handler
    const healthHandler = this.createHealthHandler();
    masterRouter.get('/health', healthHandler);

    // 5. Wire Routes
    masterRouter.use('/auth', AuthRouter.create(authController));
    masterRouter.use('/dashboard', DashboardRouter.create(dashboardController));
    masterRouter.use('/products', ProductRouter.create(productController));
    masterRouter.use('/customers', CustomerRouter.create(customerController));
    masterRouter.use('/invoices', InvoiceRouter.create(invoiceController));
    masterRouter.use('/deliveries', DeliveryRouter.create(deliveryController));
    masterRouter.use('/returns', ReturnRouter.create(returnController));
    masterRouter.use('/receipts', ReceiptRouter.create(receiptController));
    masterRouter.use('/expenses', ExpenseRouter.create(expenseController));
    masterRouter.use('/settings', SettingsRouter.create(settingsController));
    masterRouter.use('/api', ApiRouter.create(apiController, healthHandler));

    // Root redirect to dashboard
    masterRouter.get('/', (req, res) => res.redirect('/dashboard'));

    return masterRouter;
  }

  static createHealthHandler() {
    const env = EnvConfig.get();
    return async (req: any, res: any) => {
      const startTime = Date.now();
      try {
        await models.sequelize.query('SELECT 1;');
        const latencyMs = Date.now() - startTime;

        return res.status(200).json({
          status: 'ok',
          uptime_seconds: Math.floor(process.uptime()),
          timestamp: new Date().toISOString(),
          database: {
            status: 'connected',
            latency: `${latencyMs}ms`
          },
          service: 'active',
          app: env.company?.name || env.BUSINESS_NAME || 'MELDI KRUPA SAFA'
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Database ping failed';
        console.error(`Health check failed: ${errorMessage}`);

        return res.status(503).json({
          status: 'error',
          uptime_seconds: Math.floor(process.uptime()),
          timestamp: new Date().toISOString(),
          database: {
            status: 'disconnected',
            error: errorMessage
          },
          service: 'degraded'
        });
      }
    };
  }
}

module.exports = RouterFactory;
