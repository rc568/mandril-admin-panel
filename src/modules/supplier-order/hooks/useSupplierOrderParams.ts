import { useSearchParams } from 'react-router';
import type {
  SupplierOrderCurrency,
  SupplierOrderQueryParams,
  SupplierOrderStatus,
  SupplierOrderType
} from '../interfaces/api';
import { SUPPLIER_ORDER_STATUS_ENTRIES } from '../constants/supplier-order.constants';

export const useSupplierOrderParams = () => {
  const [params, setParams] = useSearchParams();
  const pageValue = Number(params.get('page'));
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const rawStatus = params.get('status');
  const rawType = params.get('type');
  const rawCurrency = params.get('currency');
  const filters: SupplierOrderQueryParams = {
    page,
    limit: 24,
    search: params.get('search')?.trim() || undefined,
    supplierId: params.get('supplierId') || undefined,
    status: SUPPLIER_ORDER_STATUS_ENTRIES.some(({ key }) => key === rawStatus)
      ? (rawStatus as SupplierOrderStatus)
      : undefined,
    type: rawType === 'PURCHASE' || rawType === 'COMPENSATION' ? (rawType as SupplierOrderType) : undefined,
    currency: rawCurrency === 'PEN' || rawCurrency === 'USD' ? (rawCurrency as SupplierOrderCurrency) : undefined
  };

  const setFilter = (key: keyof SupplierOrderQueryParams, value: string) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (key !== 'page') next.delete('page');
      if (!value || value === 'all') next.delete(key);
      else next.set(key, value.trim());
      return next;
    });
  };

  return { filters, page, setFilter };
};
