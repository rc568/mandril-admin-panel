export type StatsPeriod =
  | { view: 'historical' }
  | { view: 'annual'; year: number }
  | { view: 'monthly'; year: number; month: number };

export type SalesStatsPeriod = StatsPeriod | { view: 'range'; startDate: string; endDate: string };

export type StatsPageSize = 10 | 24 | 48;
export type RankingProductsOrderBy =
  | 'quantity_asc'
  | 'quantity_desc'
  | 'profit_asc'
  | 'profit_desc'
  | 'revenue_asc'
  | 'revenue_desc';
export type ColdProductsOrderBy = 'name_asc' | 'name_desc';

export interface StatsPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  nextPage: number | null;
  prevPage: number | null;
}

export interface RankingProductsFilters {
  page: number;
  limit: StatsPageSize;
  orderBy: RankingProductsOrderBy;
}

export interface ColdProductsFilters {
  page: number;
  limit: StatsPageSize;
  orderBy: ColdProductsOrderBy;
}

export interface InventoryStats {
  productsCount: string;
  active: string;
  nonActive: string;
  deleted: string;
  outOfStock: string;
  totalCapital: string;
  totalRevenue: string;
}
export interface InventoryResponse {
  _metadata: {
    date: string;
  };
  inventory: InventoryStats;
}

export interface SalesSummary {
  ordersCount: string;
  totalRevenue: string;
  totalCost: string;
  totalProfit: string;
  profitMargin: string;
}

export interface SalesEvolutionPoint extends SalesSummary {
  period: string;
}

export interface SalesChannelStat {
  label: string;
  ordersCount: string;
  totalRevenue: string;
  totalCost: string;
  totalProfit: string;
}

export interface SalesSummaryResponse {
  _metadata: {
    view: SalesStatsPeriod['view'];
    range: { start: string; end: string };
    daysDifference?: number;
  };
  summary: SalesSummary;
  distributionChart: { key: string; data: SalesChannelStat[] };
  evolutionChart: { unit: string; data: SalesEvolutionPoint[] };
}

export interface RankingProduct {
  variantId: number;
  code: string;
  productName: string;
  totalQuantitySold: string;
  totalRevenue: string;
  totalProfit: string;
  totalCost: string;
  variantAttributes: { attribute: string; value: string }[];
}

export interface RankingProductsResponse {
  _metadata: { pagination: StatsPagination; date: string };
  rankingProducts: RankingProduct[];
}

export interface ColdProduct {
  code: string;
  productName: string;
  currentStock: number;
  variantAttributes: { attribute: string; value: string }[];
}

export interface ColdProductsResponse {
  _metadata?: { pagination: StatsPagination; date: string };
  coldProducts?: ColdProduct[];
}
