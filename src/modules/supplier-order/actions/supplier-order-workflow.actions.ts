import {
  calculateSupplierOrderCosts,
  completeSupplierOrderReceiptReview,
  closeSupplierOrderReceiving,
  createSupplierOrderExpense,
  createSupplierOrderReceipt,
  deleteSupplierOrderExpense,
  deleteSupplierOrderReceipt,
  getSupplierOrderReceipt,
  getSupplierOrderReceipts,
  postSupplierOrderReceiptToInventory,
  updateSupplierOrderReceipt,
  updateSupplierOrderExpense
} from '../api/supplier-order.api';
import type {
  CalculateSupplierOrderCostsRequest,
  CompleteSupplierOrderReceiptReviewRequest,
  CloseSupplierOrderReceivingRequest,
  CreateSupplierOrderExpenseRequest,
  CreateSupplierOrderReceiptRequest,
  DeleteSupplierOrderExpenseRequest,
  DeleteSupplierOrderReceiptRequest,
  GetSupplierOrderReceiptRequest,
  GetSupplierOrderReceiptsRequest,
  PostSupplierOrderReceiptToInventoryRequest,
  UpdateSupplierOrderReceiptRequest,
  UpdateSupplierOrderExpenseRequest
} from '../interfaces/api';

export const createSupplierOrderExpenseAction = (request: CreateSupplierOrderExpenseRequest) =>
  createSupplierOrderExpense(request);
export const updateSupplierOrderExpenseAction = (request: UpdateSupplierOrderExpenseRequest) =>
  updateSupplierOrderExpense(request);
export const deleteSupplierOrderExpenseAction = (request: DeleteSupplierOrderExpenseRequest) =>
  deleteSupplierOrderExpense(request);
export const getSupplierOrderReceiptsAction = (request: GetSupplierOrderReceiptsRequest) =>
  getSupplierOrderReceipts(request);
export const getSupplierOrderReceiptAction = (request: GetSupplierOrderReceiptRequest) =>
  getSupplierOrderReceipt(request);
export const createSupplierOrderReceiptAction = (request: CreateSupplierOrderReceiptRequest) =>
  createSupplierOrderReceipt(request);
export const updateSupplierOrderReceiptAction = (request: UpdateSupplierOrderReceiptRequest) =>
  updateSupplierOrderReceipt(request);
export const completeSupplierOrderReceiptReviewAction = (request: CompleteSupplierOrderReceiptReviewRequest) =>
  completeSupplierOrderReceiptReview(request);
export const deleteSupplierOrderReceiptAction = (request: DeleteSupplierOrderReceiptRequest) =>
  deleteSupplierOrderReceipt(request);
export const postSupplierOrderReceiptToInventoryAction = (request: PostSupplierOrderReceiptToInventoryRequest) =>
  postSupplierOrderReceiptToInventory(request);
export const closeSupplierOrderReceivingAction = (request: CloseSupplierOrderReceivingRequest) =>
  closeSupplierOrderReceiving(request);
export const calculateSupplierOrderCostsAction = (request: CalculateSupplierOrderCostsRequest) =>
  calculateSupplierOrderCosts(request);
