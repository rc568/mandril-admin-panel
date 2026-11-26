import type { Pagination, Supplier } from './supplier.interface';

export type SupplierOrderType = 'PURCHASE' | 'COMPENSATION';
export type SupplierOrderStatus = 'PREPARING' | 'IN_TRANSIT' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';
export type SupplierOrderReviewStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
export type SupplierOrderCurrency = 'PEN' | 'USD';
export type SupplierOrderProductType = SupplierOrderType;

export interface SupplierOrderProductPayload {
  id?: string;
  productVariantId: number;
  type: SupplierOrderProductType;
  quantityOrdered: number;
  unitPrice: number;
}

export interface SupplierOrderPayload {
  supplierId: string;
  currency: SupplierOrderCurrency;
  includesIgv: boolean;
  supplierPaymentAmount: number;
  projectedExchangeRate?: number | null;
  trackingNumber?: string | null;
  importPolicy?: string | null;
  observation?: string | null;
  type?: SupplierOrderType;
  products: SupplierOrderProductPayload[];
}

export interface SupplierOrderProduct {
  id: string;
  supplierOrderId: string;
  productVariantId: number;
  type: SupplierOrderProductType;
  quantityOrdered: number;
  unitPrice: string | null;
  subtotalPrice: string | null;
  calculatedUnitCost: string | null;
  calculatedUnitCostPen: string | null;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
  productVariant: {
    id: number;
    code: string;
    isActive: boolean;
    deletedAt: string | null;
    productParent: { id: number; name: string };
  };
}

export interface SupplierOrderExpense {
  id: string;
  supplierOrderId: string;
  type: 'INTERNATIONAL_SHIPPING' | 'CUSTOMS_TAXES' | 'LOCAL_FREIGHT' | 'OTHER';
  description: string | null;
  amountUsd: string | null;
  amountPen: string | null;
  includedInSupplierPayment: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface SupplierOrder {
  id: string;
  supplierId: string;
  type: SupplierOrderType;
  status: SupplierOrderStatus;
  reviewStatus: SupplierOrderReviewStatus | null;
  recordOrigin: 'SYSTEM' | 'LEGACY_IMPORT';
  trackingNumber: string | null;
  importPolicy: string | null;
  arrivalDateLegacy: string | null;
  currency: SupplierOrderCurrency | null;
  includesIgv: boolean;
  supplierPaymentAmount: string | null;
  projectedExchangeRate: string | null;
  costCalculationVersion: string;
  observation: string | null;
  receivingClosedAt: string | null;
  receivingClosedBy: string | null;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
  supplier: Pick<Supplier, 'id' | 'name' | 'isActive'>;
  products: SupplierOrderProduct[];
  expenses: SupplierOrderExpense[];
}

export interface SupplierOrderQueryParams {
  page?: number;
  limit?: number;
  supplierId?: string;
  type?: SupplierOrderType;
  status?: SupplierOrderStatus;
  reviewStatus?: SupplierOrderReviewStatus;
  currency?: SupplierOrderCurrency;
  search?: string;
}

export interface GetSupplierOrdersResponse {
  pagination: Pagination;
  orders: SupplierOrder[];
}

export interface SupplierOrderRequest {
  id: string;
}

export interface CreateSupplierOrderRequest {
  body: SupplierOrderPayload;
}

export interface UpdateSupplierOrderRequest extends SupplierOrderRequest {
  body: Omit<Partial<SupplierOrderPayload>, 'type'>;
}

export interface UpdateProjectedExchangeRateRequest extends SupplierOrderRequest {
  body: { projectedExchangeRate: number | null };
}

export type SupplierOrderActionRequest = SupplierOrderRequest;

export type SupplierOrderResponse = SupplierOrder;
