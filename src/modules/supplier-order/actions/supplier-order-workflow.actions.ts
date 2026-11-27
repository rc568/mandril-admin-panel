import {
  calculateSupplierOrderCosts,
  closeSupplierOrderReceiving,
  createSupplierOrderExpense,
  createSupplierOrderReceipt,
  deleteSupplierOrderExpense,
  getSupplierOrderReceipt,
  getSupplierOrderReceipts,
  postSupplierOrderReceiptToInventory,
  reviewSupplierOrderReceipt,
  updateSupplierOrderExpense
} from '../api/supplier-order.api';
import type {
  CalculateSupplierOrderCostsRequest,
  CloseSupplierOrderReceivingRequest,
  CreateSupplierOrderExpenseRequest,
  CreateSupplierOrderReceiptRequest,
  DeleteSupplierOrderExpenseRequest,
  GetSupplierOrderReceiptRequest,
  GetSupplierOrderReceiptsRequest,
  PostSupplierOrderReceiptToInventoryRequest,
  ReviewSupplierOrderReceiptRequest,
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
export const reviewSupplierOrderReceiptAction = (request: ReviewSupplierOrderReceiptRequest) =>
  reviewSupplierOrderReceipt(request);
export const postSupplierOrderReceiptToInventoryAction = (request: PostSupplierOrderReceiptToInventoryRequest) =>
  postSupplierOrderReceiptToInventory(request);
export const closeSupplierOrderReceivingAction = (request: CloseSupplierOrderReceivingRequest) =>
  closeSupplierOrderReceiving(request);
export const calculateSupplierOrderCostsAction = (request: CalculateSupplierOrderCostsRequest) =>
  calculateSupplierOrderCosts(request);
