import type { SupplierOrderCurrency } from '../interfaces/api';

export const formatSupplierOrderCurrency = (amount: number | string, currency: SupplierOrderCurrency) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(Number(amount));
