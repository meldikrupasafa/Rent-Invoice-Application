import { BaseService } from './BaseService';

export class CustomerService extends BaseService<any> {
  private customerRepo: any;

  constructor(customerRepository: any) {
    super(customerRepository);
    this.customerRepo = customerRepository;
  }

  async searchCustomers(query: string = ''): Promise<any[]> {
    return this.customerRepo.searchCustomers(query);
  }

  async createCustomer(customerData: any, photoUrls: string[] = []): Promise<any> {
    const payload = {
      ...customerData,
      photoUrls: photoUrls.length ? photoUrls : []
    };
    return this.customerRepo.create(payload);
  }

  async getCustomerById(id: string): Promise<any> {
    return this.customerRepo.findById(id);
  }

  async updateCustomer(id: string, customerData: any, newPhotoUrls: string[] = []): Promise<any> {
    const customer = await this.customerRepo.findById(id);
    if (!customer) throw new Error('Customer not found');

    let existingPhotos = customerData.existingPhotos || [];
    if (typeof existingPhotos === 'string') {
      existingPhotos = [existingPhotos];
    }

    const mergedPhotos = [...existingPhotos, ...newPhotoUrls].slice(0, 4);

    const payload = {
      ...customerData,
      photoUrls: mergedPhotos
    };
    delete payload.existingPhotos;

    return this.customerRepo.update(id, payload);
  }

  async getCustomerWithHistory(id: string): Promise<any> {
    return this.customerRepo.findById(id, {
      include: [
        { association: 'invoices', include: [{ association: 'items' }] },
        { association: 'receipts' }
      ]
    });
  }

  async deleteCustomer(id: string): Promise<any> {
    const customer = await this.customerRepo.findById(id);
    if (!customer) throw new Error('Customer not found');
    return this.customerRepo.delete(id);
  }
}

module.exports = CustomerService;
