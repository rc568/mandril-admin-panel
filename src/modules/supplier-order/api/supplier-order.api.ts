import { baseApi } from '@/lib/axios/api';
import type {
  CreateSupplierOrderRequest,
  CreateSupplierOrderExpenseRequest,
  CreateSupplierOrderReceiptRequest,
  CalculateSupplierOrderCostsRequest,
  CloseSupplierOrderReceivingRequest,
  DeleteSupplierOrderExpenseRequest,
  GetSupplierOrdersResponse,
  GetSupplierOrderReceiptsRequest,
  GetSupplierOrderReceiptRequest,
  PostSupplierOrderReceiptToInventoryRequest,
  PostSupplierOrderReceiptToInventoryResponse,
  ReviewSupplierOrderReceiptRequest,
  SupplierOrderCalculatedCost,
  SupplierOrderExpense,
  SupplierOrderReceipt,
  SupplierOrderReceiptWithItems,
  SupplierOrderReceiptReviewResponse,
  SupplierOrder,
  SupplierOrderActionRequest,
  SupplierOrderQueryParams,
  UpdateProjectedExchangeRateRequest,
  UpdateSupplierOrderRequest,
  UpdateSupplierOrderExpenseRequest
} from '../interfaces/api';

export const getSupplierOrders = async (params: SupplierOrderQueryParams) => {
  const response = await baseApi.get<GetSupplierOrdersResponse>('/supplier-orders', { params });
  return response.data;
};

export const getSupplierOrderById = async (id: string) => {
  const response = await baseApi.get<SupplierOrder>(`/supplier-orders/${id}`);
  return response.data;
};

export const createSupplierOrder = async ({ body }: CreateSupplierOrderRequest) => {
  const response = await baseApi.post<SupplierOrder>('/supplier-orders', body);
  return response.data;
};

export const updateSupplierOrder = async ({ id, body }: UpdateSupplierOrderRequest) => {
  const response = await baseApi.patch<SupplierOrder>(`/supplier-orders/${id}`, body);
  return response.data;
};

export const markSupplierOrderInTransit = async ({ id }: SupplierOrderActionRequest) => {
  const response = await baseApi.post<SupplierOrder>(`/supplier-orders/${id}/in-transit`);
  return response.data;
};

export const cancelSupplierOrder = async ({ id }: SupplierOrderActionRequest) => {
  const response = await baseApi.post<SupplierOrder>(`/supplier-orders/${id}/cancel`);
  return response.data;
};

export const updateProjectedExchangeRate = async ({ id, body }: UpdateProjectedExchangeRateRequest) => {
  const response = await baseApi.patch<SupplierOrder>(`/supplier-orders/${id}/projected-exchange-rate`, body);
  return response.data;
};

export const createSupplierOrderExpense = async ({ orderId, body }: CreateSupplierOrderExpenseRequest) => {
  const response = await baseApi.post<SupplierOrderExpense>(`/supplier-orders/${orderId}/expenses`, body);
  return response.data;
};

export const updateSupplierOrderExpense = async ({ orderId, expenseId, body }: UpdateSupplierOrderExpenseRequest) => {
  const response = await baseApi.patch<SupplierOrderExpense>(`/supplier-orders/${orderId}/expenses/${expenseId}`, body);
  return response.data;
};

export const deleteSupplierOrderExpense = async ({ orderId, expenseId }: DeleteSupplierOrderExpenseRequest) => {
  const response = await baseApi.delete<null>(`/supplier-orders/${orderId}/expenses/${expenseId}`);
  return response.data;
};

export const getSupplierOrderReceipts = async ({ orderId }: GetSupplierOrderReceiptsRequest) => {
  const response = await baseApi.get<SupplierOrderReceipt[]>(`/supplier-orders/${orderId}/receipts`);
  return response.data;
};

export const getSupplierOrderReceipt = async ({ orderId, receiptId }: GetSupplierOrderReceiptRequest) => {
  const response = await baseApi.get<SupplierOrderReceiptWithItems>(
    `/supplier-orders/${orderId}/receipts/${receiptId}`
  );
  return response.data;
};

export const createSupplierOrderReceipt = async ({ orderId, body }: CreateSupplierOrderReceiptRequest) => {
  const response = await baseApi.post<SupplierOrderReceipt>(`/supplier-orders/${orderId}/receipts`, body ?? {});
  return response.data;
};

export const reviewSupplierOrderReceipt = async ({ orderId, receiptId, body }: ReviewSupplierOrderReceiptRequest) => {
  const response = await baseApi.post<SupplierOrderReceiptReviewResponse>(
    `/supplier-orders/${orderId}/receipts/${receiptId}/review`,
    body
  );
  return response.data;
};

export const postSupplierOrderReceiptToInventory = async ({
  orderId,
  receiptId
}: PostSupplierOrderReceiptToInventoryRequest) => {
  const response = await baseApi.post<PostSupplierOrderReceiptToInventoryResponse>(
    `/supplier-orders/${orderId}/receipts/${receiptId}/post-to-inventory`
  );
  return response.data;
};

export const closeSupplierOrderReceiving = async ({ orderId }: CloseSupplierOrderReceivingRequest) => {
  const response = await baseApi.post<SupplierOrder>(`/supplier-orders/${orderId}/close-receiving`);
  return response.data;
};

export const calculateSupplierOrderCosts = async ({ orderId }: CalculateSupplierOrderCostsRequest) => {
  const response = await baseApi.post<SupplierOrderCalculatedCost[]>(`/supplier-orders/${orderId}/calculate-costs`);
  return response.data;
};
