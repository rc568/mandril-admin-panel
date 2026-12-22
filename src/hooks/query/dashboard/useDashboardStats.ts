import {
  getColdProductsAction,
  getInventoryStatsAction,
  getRankingProductsAction,
  getSalesSummaryAction
} from '@/modules/dashboard/actions';
import type { ColdProductsFilters, RankingProductsFilters, StatsPeriod } from '@/modules/dashboard/interfaces/api';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { dashboardKeys } from './dashboard.keys';

export const useDashboardStats = (
  period: StatsPeriod,
  comparisonPeriod: StatsPeriod | undefined,
  rankingFilters: RankingProductsFilters,
  coldProductFilters: ColdProductsFilters
) => {
  const inventory = useQuery({
    queryKey: dashboardKeys.inventory(),
    queryFn: getInventoryStatsAction,
    staleTime: 60_000
  });

  const sales = useQuery({
    queryKey: dashboardKeys.sales(period),
    queryFn: () => getSalesSummaryAction({ period }),
    staleTime: 60_000
  });

  const salesComparison = useQuery({
    queryKey: dashboardKeys.salesComparison(comparisonPeriod),
    queryFn: () => getSalesSummaryAction({ period: comparisonPeriod! }),
    enabled: comparisonPeriod !== undefined,
    staleTime: 60_000
  });

  const ranking = useQuery({
    queryKey: dashboardKeys.ranking(period, rankingFilters),
    queryFn: () => getRankingProductsAction({ period, filters: rankingFilters }),
    placeholderData: keepPreviousData,
    staleTime: 60_000
  });

  const coldProducts = useQuery({
    queryKey: dashboardKeys.coldProducts(coldProductFilters),
    queryFn: () => getColdProductsAction({ filters: coldProductFilters }),
    select: (res) => ({
      coldProducts: res.coldProducts ?? [],
      pagination: res._metadata?.pagination,
      date: res._metadata?.date
    }),
    // placeholderData: keepPreviousData,
    staleTime: 60_000
  });

  return { inventory, sales, salesComparison, ranking, coldProducts };
};
