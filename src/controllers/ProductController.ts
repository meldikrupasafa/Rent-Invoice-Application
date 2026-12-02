import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
const CurrencyFormatter = require('../utils/CurrencyFormatter');
const DateFormatter = require('../utils/DateFormatter');

export class ProductController extends BaseController {
  public productService: any;
  private categoryRepo: any;
  private inventoryService: any;
  private whatsAppService: any;

  constructor(
    productService: any,
    categoryRepository: any,
    inventoryService: any,
    whatsAppService: any
  ) {
    super();
    this.productService = productService;
    this.categoryRepo = categoryRepository;
    this.inventoryService = inventoryService;
    this.whatsAppService = whatsAppService;
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const search = (req.query.search as string) || '';
      const categoryId = (req.query.categoryId as string) || null;
      const products = await this.productService.getAllProducts(search, categoryId);
      const categories = await this.categoryRepo.findAllActive();

      this.renderView(res, 'pages/products/list', {
        title: 'Products List',
        products,
        categories,
        search,
        selectedCategory: categoryId,
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async showCreateForm(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const categories = await this.categoryRepo.findAllActive();
      this.renderView(res, 'pages/products/form', {
        title: 'Add Product',
        product: null,
        categories
      });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const photoUrls = (req as any).processedFileUrls || [];
      const product = await this.productService.createProduct(req.body, photoUrls);
      if (
        req.xhr ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        req.headers.accept?.includes('json')
      ) {
        return this.jsonCreated(
          res,
          { product, redirectUrl: '/products' },
          'Product created successfully!'
        );
      }
      return this.redirectWithToast(res, '/products', 'success', 'Product created successfully!');
    } catch (err) {
      next(err);
    }
  }

  async showEditForm(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const product = await this.productService.productRepo.findById(req.params.id);
      if (!product) return this.redirectWithToast(res, '/products', 'error', 'Product not found.');

      const categories = await this.categoryRepo.findAllActive();
      this.renderView(res, 'pages/products/form', {
        title: 'Edit Product',
        product,
        categories
      });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const photoUrls = (req as any).processedFileUrls || [];
      const existingPhotos = req.body.existingPhotos
        ? Array.isArray(req.body.existingPhotos)
          ? req.body.existingPhotos
          : [req.body.existingPhotos]
        : [];
      await this.productService.updateProduct(req.params.id, req.body, photoUrls, existingPhotos);
      if (this.wantsJson(req)) {
        return this.jsonOk(res, { redirectUrl: '/products' }, 'Updated Successfully');
      }
      return this.redirectWithToast(res, '/products', 'success', 'Updated Successfully');
    } catch (err) {
      next(err);
    }
  }

  async checkAvailabilityView(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const products = await this.productService.getAllProducts();
      this.renderView(res, 'pages/products/check-available', {
        title: 'Check Available',
        products,
        DateFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async availableListView(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const { deliveryDate, returnDate } = req.query;
      if (
        deliveryDate &&
        returnDate &&
        new Date(returnDate as string) <= new Date(deliveryDate as string)
      ) {
        return this.redirectWithToast(
          res,
          '/products/available-list',
          'error',
          'To Date must be after From Date'
        );
      }
      const products = await this.inventoryService.getAvailableProductsCatalog(
        deliveryDate as string,
        returnDate as string
      );

      this.renderView(res, 'pages/products/available-list', {
        title: 'Available List',
        products,
        deliveryDate: (deliveryDate as string) || '',
        returnDate: (returnDate as string) || '',
        CurrencyFormatter
      });
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      await this.productService.deleteProduct(req.params.id);
      if (req.xhr || req.headers.accept?.includes('json')) {
        return this.jsonOk(res, {}, 'Product deleted successfully.');
      }
      return this.redirectWithToast(res, '/products', 'success', 'Product deleted successfully.');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ProductController;
