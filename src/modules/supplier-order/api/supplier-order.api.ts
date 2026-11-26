import { baseApi } from '@/lib/axios/api';
import type {
  CreateSupplierOrderRequest,
  GetSupplierOrdersResponse,
  SupplierOrder,
  SupplierOrderActionRequest,
  SupplierOrderQueryParams,
  UpdateProjectedExchangeRateRequest,
  UpdateSupplierOrderRequest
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
