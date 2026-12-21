import type { ColdProductsFilters, RankingProductsFilters, StatsPeriod } from '@/modules/dashboard/interfaces/api';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  inventory: () => [...dashboardKeys.all, 'inventory'] as const,
  sales: (period: StatsPeriod) => [...dashboardKeys.all, 'sales', period] as const,
  salesComparison: (period?: StatsPeriod) => [...dashboardKeys.all, 'sales-comparison', period] as const,
  ranking: (period: StatsPeriod, filters: RankingProductsFilters) =>
    [...dashboardKeys.all, 'ranking', period, filters] as const,
  coldProducts: (filters: ColdProductsFilters) => [...dashboardKeys.all, 'cold-products', filters] as const
};
