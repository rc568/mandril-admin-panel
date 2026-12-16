import type { IdentityDocumentType } from '@/constants/interfaces/document.interface';
import type { OrderProductType, OrderStatus, OrderType, ReturnCondition } from '../interfaces/api';

export const NO_INFO = 'Sin información';
export const ALL_ORDER_STATUS = 'ALL';

export const ORDER_STATUS_CONFIG = {
  PENDING: { label: 'Pendiente', className: 'bg-gray-100 text-gray-800' },
  PAID: { label: 'Pagada', className: 'bg-blue-100 text-blue-800' },
  COMPLETED: { label: 'Completada', className: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelada', className: 'bg-red-100 text-red-800' }
} as const satisfies Record<OrderStatus, { label: string; className: string }>;

export const ORDER_STATUS = Object.keys(ORDER_STATUS_CONFIG) as OrderStatus[];

export const ORDER_STATUS_OPTIONS_ARRAY = Object.entries(ORDER_STATUS_CONFIG).map(([key, value]) => ({
  key,
  label: value.label
}));

export const ORDER_STATUS_OPTIONS_WITH_ALL = [{ key: ALL_ORDER_STATUS, label: 'Todas' }, ...ORDER_STATUS_OPTIONS_ARRAY];

export const ORDER_TYPE_CONFIG = {
  SALE: { label: 'Venta', className: 'text-green-600 border border-green-600' },
  RETURN: { label: 'Devolución', className: 'text-red-600 border border-red-600' },
  EXCHANGE: { label: 'Cambio', className: 'text-indigo-600 border border-indigo-600' }
} as const satisfies Record<OrderType, { label: string; className: string }>;

export const ORDER_PRODUCT_TYPE_CONFIG = {
  SALE: { label: 'Venta', className: 'text-green-600 border border-green-600' },
  RETURN: { label: 'Devolución', className: 'text-red-600 border border-red-600' }
} as const satisfies Record<OrderProductType, { label: string; className: string }>;

export const RETURN_CONDITION_CONFIG = {
  AVAILABLE: { label: 'Disponible para la venta' },
  QUARANTINE: { label: 'En cuarentena' },
  DEFECTIVE: { label: 'Defectuoso' }
} as const satisfies Record<ReturnCondition, { label: string }>;

export const RETURN_CONDITION_KEYS = Object.keys(RETURN_CONDITION_CONFIG) as ReturnCondition[];

export const SALES_CHANNEL_CONFIG: Record<string, { className: string; chartColor: string }> = {
  WhatsApp: { className: 'bg-green-100 text-green-800', chartColor: '#16a34a' },
  'Falabella.com': { className: 'bg-green-800 text-green-100', chartColor: '#166534' },
  Agora: { className: 'bg-blue-100 text-blue-800', chartColor: '#2563eb' },
  'Mercado Libre': { className: 'bg-amber-100 text-amber-800', chartColor: '#d97706' },
  Ripley: { className: 'bg-purple-100 text-purple-800', chartColor: '#9333ea' },
  Linio: { className: 'bg-orange-500 text-orange-100', chartColor: '#ea580c' }
};

export const CLIENT_DOCUMENT_TYPE_CONFIG: Record<IdentityDocumentType, { label: string }> = {
  'SIN DOCUMENTO': { label: 'Sin documento' },
  'CARNE DE EXTRANJERIA': { label: 'Carne de extranjería' },
  PASAPORTE: { label: 'Pasaporte' },
  DNI: { label: 'DNI' },
  RUC: { label: 'RUC' },
  OTRO: { label: 'Otro' }
};
export const CLIENT_DOCUMENT_TYPE_KEYS = Object.keys(CLIENT_DOCUMENT_TYPE_CONFIG) as IdentityDocumentType[];
export const DOCUMENT_FOR_UPDATE_TYPE = CLIENT_DOCUMENT_TYPE_KEYS.filter((key) => key !== 'RUC');
export const CLIENT_ONLY_DOCUMENT_TYPE_KEYS = CLIENT_DOCUMENT_TYPE_KEYS.filter(
  (document) => document !== 'RUC' && document !== 'SIN DOCUMENTO'
);

export const ORDER_SORT_BY_OPTIONS = {
  total_sale_asc: 'Menor monto',
  total_sale_desc: 'Mayor monto',
  date_asc: 'Más antiguo',
  date_desc: 'Más reciente'
} as const;

export const ORDER_SORT_BY_ARRAY = Object.keys(ORDER_SORT_BY_OPTIONS);
export const ORDER_SORT_BY_ENTRIES = Object.entries(ORDER_SORT_BY_OPTIONS).map(([key, value]) => ({ key, value }));

export const RUC_REGEX = /^\d{11}$/;
export const INVOICE_CODE_BOLETA_REGEX = /^EB01-\d{4}$/;
export const INVOICE_CODE_FACTURA_REGEX = /^E001-\d{4}$/;
