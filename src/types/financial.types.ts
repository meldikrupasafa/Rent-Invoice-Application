export interface IFinancialBreakdown {
  subTotal: number;
  discountType: 'fixed' | 'percentage';
  discountValue: number;
  totalAmount: number;
  advanceAmount: number;
  pendingAmount: number;
  depositAmount: number;
  depositReceived: number;
  depositPending: number;
}

export interface IAvailabilityResult {
  isAvailable: boolean;
  availableQty: number;
  bookedQty: number;
  totalStock: number;
  shortCode: string;
  requestedQty: number;
}
