import type { SupplierOrderQueryParams, SupplierQueryParams } from '@/modules/supplier-order/interfaces/api';

export const supplierKeys = {
  all: ['suppliers'] as const,
  lists: () => [...supplierKeys.all, 'list'] as const,
  list: (params: SupplierQueryParams) => [...supplierKeys.lists(), params] as const,
  details: () => [...supplierKeys.all, 'detail'] as const,
  detail: (id?: string) => [...supplierKeys.details(), id] as const
};

export const supplierOrderKeys = {
  all: ['supplier-orders'] as const,
  lists: () => [...supplierOrderKeys.all, 'list'] as const,
  list: (params: SupplierOrderQueryParams) => [...supplierOrderKeys.lists(), params] as const,
  details: () => [...supplierOrderKeys.all, 'detail'] as const,
  detail: (id?: string) => [...supplierOrderKeys.details(), id] as const,
  receipts: (orderId?: string) => [...supplierOrderKeys.all, 'receipts', orderId] as const,
  receipt: (orderId?: string, receiptId?: string) => [...supplierOrderKeys.all, 'receipt', orderId, receiptId] as const
};
