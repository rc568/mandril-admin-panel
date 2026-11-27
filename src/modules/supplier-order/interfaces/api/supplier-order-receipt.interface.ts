import type { SupplierOrder } from './supplier-order.interface';

export type SupplierOrderReceiptReviewStatus = 'PENDING' | 'COMPLETED';

export interface SupplierOrderReceiptItem {
  id: string;
  receiptId: string;
  supplierOrderProductId: string | null;
  productVariantId: number;
  availableQuantity: number;
  defectiveQuantity: number;
  sourceIssueId: string | null;
  unplannedUnitCostPen: string | null;
  observation: string | null;
}

export interface SupplierOrderReceipt {
  id: string;
  supplierOrderId: string;
  sequenceNumber: number;
  receivedAt: string;
  receivedBy: string;
  reviewStatus: SupplierOrderReceiptReviewStatus;
  reviewedAt: string | null;
  reviewedBy: string | null;
  observation: string | null;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
  inventoryPosted: boolean;
}

export interface SupplierOrderReceiptWithItems extends SupplierOrderReceipt {
  items: SupplierOrderReceiptItem[];
}

export interface CreateSupplierOrderReceiptRequest {
  orderId: string;
  body?: { receivedAt?: string; observation?: string | null };
}

export interface GetSupplierOrderReceiptsRequest {
  orderId: string;
}

export interface GetSupplierOrderReceiptRequest extends GetSupplierOrderReceiptsRequest {
  receiptId: string;
}

export interface ReviewSupplierOrderReceiptItemPayload {
  supplierOrderProductId?: string | null;
  productVariantId?: number;
  availableQuantity: number;
  defectiveQuantity: number;
  sourceIssueId?: string | null;
  observation?: string | null;
}

export interface ReviewSupplierOrderReceiptRequest extends GetSupplierOrderReceiptRequest {
  body: { items: ReviewSupplierOrderReceiptItemPayload[]; observation?: string | null };
}

export type PostSupplierOrderReceiptToInventoryRequest = GetSupplierOrderReceiptRequest;

export interface CloseSupplierOrderReceivingRequest {
  orderId: string;
}

export interface CalculateSupplierOrderCostsRequest {
  orderId: string;
}

export interface SupplierOrderCalculatedCost {
  supplierOrderProductId: string;
  calculatedUnitCost: string;
  calculatedUnitCostPen: string | null;
}

export interface PostSupplierOrderReceiptToInventoryResponse {
  receiptId: string;
  inventoryPosted: true;
}

export type SupplierOrderActionResponse = SupplierOrder;
export type SupplierOrderReceiptReviewResponse = Omit<SupplierOrderReceiptWithItems, 'inventoryPosted'>;
