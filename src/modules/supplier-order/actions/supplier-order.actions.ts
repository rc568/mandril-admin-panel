import {
  cancelSupplierOrder,
  createSupplierOrder,
  getSupplierOrderById,
  getSupplierOrders,
  markSupplierOrderInTransit,
  updateProjectedExchangeRate,
  updateSupplierOrder
} from '../api/supplier-order.api';
import type {
  CreateSupplierOrderRequest,
  SupplierOrderActionRequest,
  SupplierOrderQueryParams,
  UpdateProjectedExchangeRateRequest,
  UpdateSupplierOrderRequest
} from '../interfaces/api';

export const getSupplierOrdersAction = (params: SupplierOrderQueryParams) => getSupplierOrders(params);
export const getSupplierOrderByIdAction = (id: string) => getSupplierOrderById(id);
export const createSupplierOrderAction = (request: CreateSupplierOrderRequest) => createSupplierOrder(request);
export const updateSupplierOrderAction = (request: UpdateSupplierOrderRequest) => updateSupplierOrder(request);
export const markSupplierOrderInTransitAction = (request: SupplierOrderActionRequest) =>
  markSupplierOrderInTransit(request);
export const cancelSupplierOrderAction = (request: SupplierOrderActionRequest) => cancelSupplierOrder(request);
export const updateProjectedExchangeRateAction = (request: UpdateProjectedExchangeRateRequest) =>
  updateProjectedExchangeRate(request);
