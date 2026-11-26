import { useApiMutation } from '@/hooks/common/useApiMutation';
import { queryClient } from '@/lib/tanstack-query/query-client';
import {
  cancelSupplierOrderAction,
  createSupplierAction,
  createSupplierOrderAction,
  markSupplierOrderInTransitAction,
  updateProjectedExchangeRateAction,
  updateSupplierAction,
  updateSupplierOrderAction
} from '@/modules/supplier-order/actions';
import { supplierOrderMessages, supplierMessages } from '@/modules/supplier-order/constants/supplier-order.messages';
import type {
  CreateSupplierOrderRequest,
  CreateSupplierRequest,
  Supplier,
  SupplierOrder,
  SupplierOrderActionRequest,
  UpdateProjectedExchangeRateRequest,
  UpdateSupplierOrderRequest,
  UpdateSupplierRequest
} from '@/modules/supplier-order/interfaces/api';
import { supplierKeys, supplierOrderKeys } from './supplier-orders.keys';

export const useSupplierMutation = () => {
  const createSupplier = useApiMutation<Supplier, CreateSupplierRequest>({
    mutationFn: createSupplierAction,
    successMessage: supplierMessages.CREATED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierKeys.all })
  });
  const updateSupplier = useApiMutation<Supplier, UpdateSupplierRequest>({
    mutationFn: updateSupplierAction,
    successMessage: supplierMessages.UPDATED,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.all });
      queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all });
    }
  });
  const createOrder = useApiMutation<SupplierOrder, CreateSupplierOrderRequest>({
    mutationFn: createSupplierOrderAction,
    successMessage: supplierOrderMessages.CREATED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all })
  });
  const updateOrder = useApiMutation<SupplierOrder, UpdateSupplierOrderRequest>({
    mutationFn: updateSupplierOrderAction,
    successMessage: supplierOrderMessages.UPDATED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all })
  });
  const markInTransit = useApiMutation<SupplierOrder, SupplierOrderActionRequest>({
    mutationFn: markSupplierOrderInTransitAction,
    successMessage: supplierOrderMessages.MARKED_IN_TRANSIT,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all })
  });
  const cancelOrder = useApiMutation<SupplierOrder, SupplierOrderActionRequest>({
    mutationFn: cancelSupplierOrderAction,
    successMessage: supplierOrderMessages.CANCELLED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all })
  });
  const updateExchangeRate = useApiMutation<SupplierOrder, UpdateProjectedExchangeRateRequest>({
    mutationFn: updateProjectedExchangeRateAction,
    successMessage: supplierOrderMessages.EXCHANGE_RATE_UPDATED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all })
  });

  return { createSupplier, updateSupplier, createOrder, updateOrder, markInTransit, cancelOrder, updateExchangeRate };
};
