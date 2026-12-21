import { useState } from 'react';
import type { ColdProductsOrderBy, RankingProductsOrderBy, StatsPageSize, StatsPeriod } from '../interfaces/api';

export const useDashboardTableFilters = (period: StatsPeriod) => {
  const periodKey = JSON.stringify(period);
  const [rankingPageState, setRankingPageState] = useState({ periodKey, page: 1 });
  const rankingPage = rankingPageState.periodKey === periodKey ? rankingPageState.page : 1;
  const [rankingPageSize, setRankingPageSize] = useState<StatsPageSize>(10);
  const [rankingOrderBy, setRankingOrderBy] = useState<RankingProductsOrderBy>('revenue_desc');
  const [coldProductsPage, setColdProductsPage] = useState(1);
  const [coldProductsPageSize, setColdProductsPageSize] = useState<StatsPageSize>(10);
  const [coldProductsOrderBy, setColdProductsOrderBy] = useState<ColdProductsOrderBy>('name_asc');
  const setRankingPage = (page: number) => setRankingPageState({ periodKey, page });

  return {
    rankingFilters: { page: rankingPage, limit: rankingPageSize, orderBy: rankingOrderBy },
    coldProductsFilters: { page: coldProductsPage, limit: coldProductsPageSize, orderBy: coldProductsOrderBy },
    rankingOrderBy,
    coldProductsOrderBy,
    setRankingOrderBy: (orderBy: RankingProductsOrderBy) => {
      setRankingOrderBy(orderBy);
      setRankingPage(1);
    },
    setColdProductsOrderBy: (orderBy: ColdProductsOrderBy) => {
      setColdProductsOrderBy(orderBy);
      setColdProductsPage(1);
    },
    setRankingPage,
    setColdProductsPage,
    setRankingPageSize: (pageSize: StatsPageSize) => {
      setRankingPageSize(pageSize);
      setRankingPage(1);
    },
    setColdProductsPageSize: (pageSize: StatsPageSize) => {
      setColdProductsPageSize(pageSize);
      setColdProductsPage(1);
    }
  };
};
