import { getSupplierByIdAction, getSuppliersAction } from '@/modules/supplier-order/actions';
import type { SupplierQueryParams } from '@/modules/supplier-order/interfaces/api';
import { useQuery } from '@tanstack/react-query';
import { supplierKeys } from './supplier-orders.keys';

export const useSuppliers = (params: SupplierQueryParams) =>
  useQuery({ queryKey: supplierKeys.list(params), queryFn: () => getSuppliersAction(params) });

export const useSupplier = (id?: string) =>
  useQuery({
    queryKey: supplierKeys.detail(id),
    queryFn: () => getSupplierByIdAction(id!),
    enabled: Boolean(id)
  });
