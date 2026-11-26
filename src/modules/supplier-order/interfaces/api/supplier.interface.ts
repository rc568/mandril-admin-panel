export interface Supplier {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface SupplierPayload {
  name: string;
  description?: string | null;
  isActive?: boolean;
}

export interface SupplierQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: string;
}

export interface GetSuppliersResponse {
  pagination: Pagination;
  suppliers: Supplier[];
}

export interface SupplierRequest {
  id: string;
}

export interface SupplierMutationRequest {
  body: SupplierPayload;
}

export interface CreateSupplierRequest extends SupplierMutationRequest {}

export interface UpdateSupplierRequest extends Omit<SupplierMutationRequest, 'body'> {
  id: string;
  body: Partial<SupplierPayload>;
}

export type SupplierResponse = Supplier;

export interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  nextPage: number | null;
  prevPage: number | null;
}
