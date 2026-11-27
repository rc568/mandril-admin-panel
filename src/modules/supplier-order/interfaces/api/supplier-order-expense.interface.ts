export type SupplierOrderExpenseType = 'INTERNATIONAL_SHIPPING' | 'CUSTOMS_TAXES' | 'LOCAL_FREIGHT' | 'OTHER';

export interface SupplierOrderExpense {
  id: string;
  supplierOrderId: string;
  type: SupplierOrderExpenseType;
  description: string | null;
  amountUsd: string | null;
  amountPen: string | null;
  includedInSupplierPayment: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface SupplierOrderExpensePayload {
  type: SupplierOrderExpenseType;
  description?: string | null;
  amountUsd?: number | null;
  amountPen?: number | null;
  includedInSupplierPayment: boolean;
}

export interface CreateSupplierOrderExpenseRequest {
  orderId: string;
  body: SupplierOrderExpensePayload;
}

export interface UpdateSupplierOrderExpenseRequest {
  orderId: string;
  expenseId: string;
  body: Partial<SupplierOrderExpensePayload>;
}

export interface DeleteSupplierOrderExpenseRequest {
  orderId: string;
  expenseId: string;
}
