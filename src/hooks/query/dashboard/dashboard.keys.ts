import type { StatsPeriod } from '@/modules/dashboard/interfaces/dashboard-stats.interface';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  inventory: () => [...dashboardKeys.all, 'inventory'] as const,
  sales: (period: StatsPeriod) => [...dashboardKeys.all, 'sales', period] as const,
  salesComparison: (period?: StatsPeriod) => [...dashboardKeys.all, 'sales-comparison', period] as const,
  ranking: (period: StatsPeriod) => [...dashboardKeys.all, 'ranking', period] as const,
  coldProducts: () => [...dashboardKeys.all, 'cold-products'] as const
};
