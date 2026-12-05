import { Op } from 'sequelize';
import { BaseService } from './BaseService';
import { NotFoundError, BadRequestError } from '../utils/AppError';

export class InventoryService extends BaseService<any> {
  private productRepo: any;
  private invoiceItemModel: any;

  constructor(productRepository: any, invoiceItemModel: any) {
    super(productRepository);
    this.productRepo = productRepository;
    this.invoiceItemModel = invoiceItemModel;
  }

  async checkAvailability(
    productId: string,
    deliveryDate: string | Date,
    returnDate: string | Date,
    requestedQty: number | string = 1,
    excludeInvoiceId?: string
  ): Promise<any> {
    const product = await this.productRepo.findById(productId);
    if (!product) {
      throw new NotFoundError(`Product not found.`);
    }

    const reqQty = parseInt(String(requestedQty), 10) || 1;

    if (
      !deliveryDate ||
      !returnDate ||
      isNaN(new Date(deliveryDate).getTime()) ||
      isNaN(new Date(returnDate).getTime())
    ) {
      return {
        productId: product.id,
        shortCode: product.shortCode,
        title: product.title,
        totalStock: product.totalStock,
        rentedQty: 0,
        availableQty: product.totalStock,
        isAvailable: product.totalStock >= reqQty,
        conflicts: []
      };
    }

    const dDate = new Date(deliveryDate);
    const rDate = new Date(returnDate);

    if (rDate <= dDate) {
      throw new BadRequestError('Return date & time must be after delivery date & time.');
    }

    const overlappingWhere: any = {
      productId,
      itemStatus: { [Op.in]: ['booked', 'ready', 'delivered'] },
      [Op.and]: [{ deliveryDateTime: { [Op.lte]: rDate } }, { returnDateTime: { [Op.gte]: dDate } }]
    };
    if (excludeInvoiceId) {
      overlappingWhere.invoiceId = { [Op.ne]: excludeInvoiceId };
    }

    const overlappingItems = await this.invoiceItemModel.findAll({
      where: overlappingWhere,
      include: [{ association: 'invoice', include: [{ association: 'customer' }] }]
    });

    const rentedQty = overlappingItems.reduce(
      (sum: number, item: any) => sum + (parseInt(item.quantity, 10) || 0),
      0
    );
    const availableQty = Math.max(0, product.totalStock - rentedQty);

    return {
      productId: product.id,
      shortCode: product.shortCode,
      title: product.title,
      totalStock: product.totalStock,
      rentedQty,
      availableQty,
      isAvailable: availableQty >= reqQty,
      conflicts: overlappingItems.map((item: any) => ({
        invoiceNumber: item.invoice ? item.invoice.invoiceNumber : 'N/A',
        customerName:
          item.invoice && item.invoice.customer ? item.invoice.customer.fullName : 'N/A',
        deliveryDateTime: item.deliveryDateTime,
        returnDateTime: item.returnDateTime,
        quantity: item.quantity
      }))
    };
  }

  async getAvailableProductsCatalog(
    deliveryDate?: string | Date,
    returnDate?: string | Date
  ): Promise<any[]> {
    const allProducts = await this.productRepo.findAll({ isActive: true });

    if (!deliveryDate || !returnDate) {
      return allProducts.map((p: any) => ({
        ...p.toJSON(),
        availableQty: p.totalStock,
        rentedQty: 0
      }));
    }

    const dDate = new Date(deliveryDate);
    const rDate = new Date(returnDate);

    if (rDate <= dDate) {
      throw new BadRequestError('Return date & time must be after delivery date & time.');
    }

    const results = [];
    for (const product of allProducts) {
      const overlappingItems = await this.invoiceItemModel.findAll({
        where: {
          productId: product.id,
          itemStatus: { [Op.in]: ['booked', 'ready', 'delivered'] },
          [Op.and]: [
            { deliveryDateTime: { [Op.lte]: rDate } },
            { returnDateTime: { [Op.gte]: dDate } }
          ]
        }
      });

      const rentedQty = overlappingItems.reduce(
        (sum: number, item: any) => sum + (parseInt(item.quantity, 10) || 0),
        0
      );
      const availableQty = Math.max(0, product.totalStock - rentedQty);

      results.push({
        ...product.toJSON(),
        rentedQty,
        availableQty,
        isAvailable: availableQty > 0
      });
    }

    return results;
  }
}

module.exports = InventoryService;
