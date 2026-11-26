import { baseApi } from '@/lib/axios/api';
import type {
  CreateSupplierRequest,
  GetSuppliersResponse,
  Supplier,
  SupplierQueryParams,
  UpdateSupplierRequest
} from '../interfaces/api';

export const getSuppliers = async (params: SupplierQueryParams) => {
  const response = await baseApi.get<GetSuppliersResponse>('/suppliers', { params });
  return response.data;
};

export const getSupplierById = async (id: string) => {
  const response = await baseApi.get<Supplier>(`/suppliers/${id}`);
  return response.data;
};

export const createSupplier = async ({ body }: CreateSupplierRequest) => {
  const response = await baseApi.post<Supplier>('/suppliers', body);
  return response.data;
};

export const updateSupplier = async ({ id, body }: UpdateSupplierRequest) => {
  const response = await baseApi.patch<Supplier>(`/suppliers/${id}`, body);
  return response.data;
};
