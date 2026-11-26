import { getSupplierOrderByIdAction, getSupplierOrdersAction } from '@/modules/supplier-order/actions';
import type { SupplierOrderQueryParams } from '@/modules/supplier-order/interfaces/api';
import { useQuery } from '@tanstack/react-query';
import { supplierOrderKeys } from './supplier-orders.keys';

export const useSupplierOrders = (params: SupplierOrderQueryParams) =>
  useQuery({ queryKey: supplierOrderKeys.list(params), queryFn: () => getSupplierOrdersAction(params) });

export const useSupplierOrder = (id?: string) =>
  useQuery({
    queryKey: supplierOrderKeys.detail(id),
    queryFn: () => getSupplierOrderByIdAction(id!),
    enabled: Boolean(id)
  });
