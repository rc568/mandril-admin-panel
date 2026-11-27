import { useApiMutation } from '@/hooks/common/useApiMutation';
import { queryClient } from '@/lib/tanstack-query/query-client';
import {
  calculateSupplierOrderCostsAction,
  completeSupplierOrderReceiptReviewAction,
  closeSupplierOrderReceivingAction,
  createSupplierOrderExpenseAction,
  createSupplierOrderReceiptAction,
  deleteSupplierOrderExpenseAction,
  deleteSupplierOrderReceiptAction,
  postSupplierOrderReceiptToInventoryAction,
  updateSupplierOrderReceiptAction,
  updateSupplierOrderExpenseAction
} from '@/modules/supplier-order/actions';
import { supplierOrderMessages } from '@/modules/supplier-order/constants/supplier-order.messages';
import type {
  CalculateSupplierOrderCostsRequest,
  CompleteSupplierOrderReceiptReviewRequest,
  CloseSupplierOrderReceivingRequest,
  CreateSupplierOrderExpenseRequest,
  CreateSupplierOrderReceiptRequest,
  DeleteSupplierOrderExpenseRequest,
  DeleteSupplierOrderReceiptRequest,
  DeleteSupplierOrderReceiptResponse,
  PostSupplierOrderReceiptToInventoryRequest,
  SupplierOrder,
  SupplierOrderCalculatedCost,
  SupplierOrderExpense,
  SupplierOrderReceiptReviewResponse,
  PostSupplierOrderReceiptToInventoryResponse,
  UpdateSupplierOrderExpenseRequest,
  UpdateSupplierOrderReceiptRequest,
  SupplierOrderReceiptWithItems
} from '@/modules/supplier-order/interfaces/api';
import { supplierOrderKeys } from './supplier-orders.keys';

const invalidateSupplierOrders = () => queryClient.invalidateQueries({ queryKey: supplierOrderKeys.all });

export const useSupplierOrderWorkflowMutation = () => {
  const createExpense = useApiMutation<SupplierOrderExpense, CreateSupplierOrderExpenseRequest>({
    mutationFn: createSupplierOrderExpenseAction,
    successMessage: supplierOrderMessages.EXPENSE_CREATED,
    onSuccess: invalidateSupplierOrders
  });
  const updateExpense = useApiMutation<SupplierOrderExpense, UpdateSupplierOrderExpenseRequest>({
    mutationFn: updateSupplierOrderExpenseAction,
    successMessage: supplierOrderMessages.EXPENSE_UPDATED,
    onSuccess: invalidateSupplierOrders
  });
  const deleteExpense = useApiMutation<null, DeleteSupplierOrderExpenseRequest>({
    mutationFn: deleteSupplierOrderExpenseAction,
    successMessage: supplierOrderMessages.EXPENSE_DELETED,
    onSuccess: invalidateSupplierOrders
  });
  const createReceipt = useApiMutation<SupplierOrderReceiptWithItems, CreateSupplierOrderReceiptRequest>({
    mutationFn: createSupplierOrderReceiptAction,
    successMessage: supplierOrderMessages.RECEIPT_CREATED,
    onSuccess: invalidateSupplierOrders
  });
  const updateReceipt = useApiMutation<SupplierOrderReceiptWithItems, UpdateSupplierOrderReceiptRequest>({
    mutationFn: updateSupplierOrderReceiptAction,
    successMessage: supplierOrderMessages.RECEIPT_UPDATED,
    onSuccess: invalidateSupplierOrders
  });
  const completeReview = useApiMutation<SupplierOrderReceiptReviewResponse, CompleteSupplierOrderReceiptReviewRequest>({
    mutationFn: completeSupplierOrderReceiptReviewAction,
    successMessage: supplierOrderMessages.RECEIPT_REVIEWED,
    onSuccess: invalidateSupplierOrders
  });
  const deleteReceipt = useApiMutation<DeleteSupplierOrderReceiptResponse, DeleteSupplierOrderReceiptRequest>({
    mutationFn: deleteSupplierOrderReceiptAction,
    successMessage: supplierOrderMessages.RECEIPT_DELETED,
    onSuccess: invalidateSupplierOrders
  });
  const postReceiptToInventory = useApiMutation<
    PostSupplierOrderReceiptToInventoryResponse,
    PostSupplierOrderReceiptToInventoryRequest
  >({
    mutationFn: postSupplierOrderReceiptToInventoryAction,
    successMessage: supplierOrderMessages.RECEIPT_POSTED,
    onSuccess: invalidateSupplierOrders
  });
  const closeReceiving = useApiMutation<SupplierOrder, CloseSupplierOrderReceivingRequest>({
    mutationFn: closeSupplierOrderReceivingAction,
    successMessage: supplierOrderMessages.RECEIVING_CLOSED,
    onSuccess: invalidateSupplierOrders
  });
  const calculateCosts = useApiMutation<SupplierOrderCalculatedCost[], CalculateSupplierOrderCostsRequest>({
    mutationFn: calculateSupplierOrderCostsAction,
    successMessage: supplierOrderMessages.COSTS_CALCULATED,
    onSuccess: invalidateSupplierOrders
  });

  return {
    createExpense,
    updateExpense,
    deleteExpense,
    createReceipt,
    updateReceipt,
    completeReview,
    deleteReceipt,
    postReceiptToInventory,
    closeReceiving,
    calculateCosts
  };
};
