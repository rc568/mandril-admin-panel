import { baseApi } from '@/lib/axios/api';
import type {
  ColdProductsFilters,
  ColdProductsResponse,
  InventoryResponse,
  RankingProductsFilters,
  RankingProductsResponse,
  SalesStatsPeriod,
  SalesSummaryResponse,
  StatsPeriod
} from '../interfaces/api';

export const getInventoryStats = async () => {
  const response = await baseApi.get<InventoryResponse>('/stats/inventory');
  return response.data;
};

export const getSalesSummary = async (period: SalesStatsPeriod) => {
  const response = await baseApi.get<SalesSummaryResponse>('/stats/sales/summary', { params: period });
  return response.data;
};

export const getRankingProducts = async (period: StatsPeriod, filters: RankingProductsFilters) => {
  const response = await baseApi.get<RankingProductsResponse>('/stats/products/ranking', {
    params: { ...period, ...filters }
  });
  return response.data;
};

export const getColdProducts = async (filters: ColdProductsFilters) => {
  const response = await baseApi.get<ColdProductsResponse>('/stats/products/cold', {
    params: filters
  });
  return response.data;
};
