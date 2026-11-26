import { createSupplier, getSupplierById, getSuppliers, updateSupplier } from '../api/supplier.api';
import type { CreateSupplierRequest, SupplierQueryParams, UpdateSupplierRequest } from '../interfaces/api';

export const getSuppliersAction = (params: SupplierQueryParams) => getSuppliers(params);
export const getSupplierByIdAction = (id: string) => getSupplierById(id);
export const createSupplierAction = (request: CreateSupplierRequest) => createSupplier(request);
export const updateSupplierAction = (request: UpdateSupplierRequest) => updateSupplier(request);
