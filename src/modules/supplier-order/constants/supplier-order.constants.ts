import type { SupplierOrderReviewStatus, SupplierOrderStatus, SupplierOrderType } from '../interfaces/api';

export const SUPPLIER_ORDER_STATUS_CONFIG = {
  PREPARING: { label: 'En preparación', className: 'bg-gray-100 text-gray-800' },
  IN_TRANSIT: { label: 'En camino', className: 'bg-blue-100 text-blue-800' },
  PARTIALLY_RECEIVED: { label: 'Recepción parcial', className: 'bg-yellow-100 text-yellow-800' },
  RECEIVED: { label: 'Recibida', className: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelada', className: 'bg-red-100 text-red-800' }
} as const satisfies Record<SupplierOrderStatus, { label: string; className: string }>;

// export const SUPPLIER_ORDER_STATUS_KEYS = Object.keys(SUPPLIER_ORDER_STATUS_CONFIG) as SupplierOrderStatus[];

export const SUPPLIER_ORDER_STATUS_ENTRIES = Object.entries(SUPPLIER_ORDER_STATUS_CONFIG).map(([key, value]) => ({
  key,
  label: value.label
}));

export const SUPPLIER_ORDER_REVIEW_STATUS_CONFIG = {
  PENDING: { label: 'Pendiente', className: 'bg-gray-100 text-gray-800' },
  IN_PROGRESS: { label: 'En progreso', className: 'bg-yellow-100 text-yellow-800' },
  COMPLETED: { label: 'Completa', className: 'bg-green-100 text-green-800' }
} as const satisfies Record<SupplierOrderReviewStatus, { label: string; className: string }>;

// export const SUPPLIER_ORDER_REVIEW_STATUS_KEYS = Object.keys(
//   SUPPLIER_ORDER_REVIEW_STATUS_CONFIG
// ) as SupplierOrderReviewStatus[];

// export const SUPPLIER_ORDER_REVIEW_STATUS_ENTRIES = Object.entries(SUPPLIER_ORDER_REVIEW_STATUS_CONFIG).map(
//   ([key, value]) => ({
//     key,
//     label: value.label
//   })
// );

export const SUPPLIER_ORDER_TYPE_CONFIG = {
  PURCHASE: { label: 'Compra', className: 'text-indigo-700 border border-indigo-700' },
  COMPENSATION: { label: 'Compensación', className: 'text-rose-400 border border-rose-400' }
} as const satisfies Record<SupplierOrderType, { label: string; className: string }>;
