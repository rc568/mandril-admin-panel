import { getRankingProducts } from '../api/dashboard.api';
import type { RankingProductsFilters, StatsPeriod } from '../interfaces/api';

export const getRankingProductsAction = async ({
  period,
  filters
}: {
  period: StatsPeriod;
  filters: RankingProductsFilters;
}) => {
  return await getRankingProducts(period, filters);
};
