import { BaseService } from './BaseService';
import { ConflictError, NotFoundError } from '../utils/AppError';

export class ProductService extends BaseService<any> {
  private productRepo: any;
  private categoryRepo: any;

  constructor(productRepository: any, categoryRepository: any) {
    super(productRepository);
    this.productRepo = productRepository;
    this.categoryRepo = categoryRepository;
  }

  async getAllProducts(query: string = '', categoryId: string | null = null): Promise<any[]> {
    return this.productRepo.searchProducts(query, categoryId);
  }

  async createProduct(productData: any, photoUrls: string[] = []): Promise<any> {
    const existing = await this.productRepo.findByShortCode(productData.shortCode);
    if (existing) {
      throw new ConflictError(`Product code "${productData.shortCode}" is already in use.`);
    }

    const payload = {
      ...productData,
      categoryId: productData.categoryId || null,
      photoUrls: photoUrls.length ? photoUrls.slice(0, 4) : ['/assets/logo.jpg']
    };

    return this.productRepo.create(payload);
  }

  async updateProduct(
    id: string,
    productData: any,
    newPhotoUrls: string[] = [],
    existingPhotoUrls: string[] | null = null
  ): Promise<any> {
    const product = await this.productRepo.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found.');
    }

    let updatedPhotos: string[];
    if (existingPhotoUrls !== null) {
      updatedPhotos = [...existingPhotoUrls, ...newPhotoUrls].slice(0, 4);
    } else {
      updatedPhotos = newPhotoUrls.length ? newPhotoUrls : product.photoUrls;
    }

    if (updatedPhotos.length === 0) {
      updatedPhotos = ['/assets/logo.jpg'];
    }

    return this.productRepo.update(id, {
      ...productData,
      categoryId: productData.categoryId || null,
      photoUrls: updatedPhotos
    });
  }

  async deleteProduct(id: string): Promise<any> {
    const product = await this.productRepo.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found.');
    }
    return this.productRepo.delete(id);
  }
}

module.exports = ProductService;
