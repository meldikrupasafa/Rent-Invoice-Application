export interface IUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'superadmin' | 'admin' | 'staff';
  mobile?: string | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBusinessProfile {
  id: string;
  businessName: string;
  tagline?: string | null;
  ownerName?: string | null;
  phonePrimary: string;
  phoneSecondary?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  pincode?: string | null;
  state?: string | null;
  gstNumber?: string | null;
  upiId?: string | null;
  logoPath?: string | null;
  termsConditions?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICategory {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IProduct {
  id: string;
  categoryId?: string | null;
  productType: 'safa' | 'sherwani' | 'blazer' | 'suit' | 'accessory';
  shortCode: string;
  title?: string | null;
  description?: string | null;
  totalStock: number;
  availableStock: number;
  unit: string;
  rentPrice: number;
  salePrice: number;
  photoUrls: string[];
  isActive: boolean;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICustomer {
  id: string;
  fullName: string;
  mobilePrimary: string;
  mobileSecondary?: string | null;
  whatsappNo?: string | null;
  billingAddress?: string | null;
  shippingAddress?: string | null;
  city?: string | null;
  gstNumber?: string | null;
  upiId?: string | null;
  photoUrls: string[];
  saveToContacts: boolean;
  notes?: string | null;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IInvoiceItem {
  id: string;
  invoiceId: string;
  productId?: string | null;
  productCodeSnapshot: string;
  productNameSnapshot?: string | null;
  photoSnapshot?: string | null;
  quantity: number;
  rate: number;
  lineTotal: number;
  deliveryDateTime: Date;
  returnDateTime: Date;
  itemStatus: 'booked' | 'ready' | 'delivered' | 'returned';
  returnedQty: number;
  remarks?: string | null;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IInvoice {
  id: string;
  customerId: string;
  series: string;
  billNo: number;
  invoiceNumber: string;
  invoiceType: 'rent' | 'sale';
  entryDate: Date;
  subTotal: number;
  discountType: 'fixed' | 'percentage';
  discountValue: number;
  totalAmount: number;
  advanceAmount: number;
  pendingAmount: number;
  paymentMode: 'CASH IN HAND' | 'BANK AC' | 'RAZORPAY' | 'UPI';
  depositAmount: number;
  depositReceived: number;
  depositPending: number;
  status: 'booked' | 'ready' | 'delivered' | 'returned' | 'completed' | 'canceled';
  notes?: string | null;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
  items?: IInvoiceItem[];
  customer?: ICustomer;
}

export interface IExpense {
  id: string;
  title: string;
  category: string;
  amount: number;
  paymentMode: 'CASH IN HAND' | 'BANK AC';
  expenseDate: Date;
  notes?: string | null;
  receiptUrl?: string | null;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IReceipt {
  id: string;
  receiptNumber: string;
  customerId: string;
  invoiceId?: string | null;
  receiptDate: Date;
  receivedAmount: number;
  discountAllowed: number;
  paymentMode: 'CASH IN HAND' | 'BANK AC' | 'UPI';
  transactionRef?: string | null;
  notes?: string | null;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IDeposit {
  id: string;
  customerId: string;
  invoiceId: string;
  depositAmount: number;
  refundedAmount: number;
  status: 'held' | 'refunded' | 'forfeited';
  refundDate?: Date | null;
  remarks?: string | null;
  deletedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}
