import { useQuery } from '@tanstack/react-query';
import {
  getColdProducts,
  getInventoryStats,
  getRankingProducts,
  getSalesSummary
} from '@/modules/dashboard/api/dashboard.api';
import type { StatsPeriod } from '@/modules/dashboard/interfaces/dashboard-stats.interface';
import { dashboardKeys } from './dashboard.keys';

export const useDashboardStats = (period: StatsPeriod, comparisonPeriod?: StatsPeriod) => {
  const inventory = useQuery({ queryKey: dashboardKeys.inventory(), queryFn: getInventoryStats, staleTime: 60_000 });
  const sales = useQuery({
    queryKey: dashboardKeys.sales(period),
    queryFn: () => getSalesSummary(period),
    staleTime: 60_000
  });
  const salesComparison = useQuery({
    queryKey: dashboardKeys.salesComparison(comparisonPeriod),
    queryFn: () => getSalesSummary(comparisonPeriod!),
    enabled: comparisonPeriod !== undefined,
    staleTime: 60_000
  });
  const ranking = useQuery({
    queryKey: dashboardKeys.ranking(period),
    queryFn: () => getRankingProducts(period),
    staleTime: 60_000
  });
  const coldProducts = useQuery({
    queryKey: dashboardKeys.coldProducts(),
    queryFn: getColdProducts,
    staleTime: 60_000
  });

  return { inventory, sales, salesComparison, ranking, coldProducts };
};
