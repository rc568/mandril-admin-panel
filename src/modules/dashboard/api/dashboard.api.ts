import { baseApi } from '@/lib/axios/api';
import type {
  ColdProductsResponse,
  InventoryStats,
  RankingProductsResponse,
  SalesSummaryResponse,
  StatsPeriod
} from '../interfaces/dashboard-stats.interface';

export const getInventoryStats = async () => {
  const response = await baseApi.get<{ inventory: InventoryStats }>('/stats/inventory');
  return response.data;
};

export const getSalesSummary = async (period: StatsPeriod) => {
  const response = await baseApi.get<SalesSummaryResponse>('/stats/sales/summary', { params: period });
  return response.data;
};

export const getRankingProducts = async (period: StatsPeriod) => {
  const response = await baseApi.get<RankingProductsResponse>('/stats/products/ranking', {
    params: { ...period, page: 1, limit: 10, orderBy: 'revenue_desc' }
  });
  return response.data;
};

export const getColdProducts = async () => {
  const response = await baseApi.get<ColdProductsResponse>('/stats/products/cold', {
    params: { page: 1, limit: 10, orderBy: 'name_asc' }
  });
  return response.data;
};
