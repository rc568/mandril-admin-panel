export type StatsPeriod =
  | { view: 'historical' }
  | { view: 'annual'; year: number }
  | { view: 'monthly'; year: number; month: number };

export interface InventoryStats {
  productsCount: number | string;
  active: number | string;
  nonActive: number | string;
  deleted: number | string;
  outOfStock: number | string;
  totalCapital: number | string;
  totalRevenue: number | string;
}

export interface SalesSummary {
  ordersCount: number | string;
  totalRevenue: number | string;
  totalCost: number | string;
  totalProfit: number | string;
  profitMargin: number | string;
}

export interface SalesEvolutionPoint extends SalesSummary {
  period: string;
}

export interface SalesChannelStat {
  label: string;
  ordersCount: number | string;
  totalRevenue: number | string;
  totalCost: number | string;
  totalProfit: number | string;
}

export interface SalesSummaryResponse {
  _metadata: {
    view: StatsPeriod['view'];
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
  totalQuantitySold: number | string;
  totalRevenue: number | string;
  totalProfit: number | string;
  totalCost: number | string;
  variantAttributes: { attribute: string; value: string }[];
}

export interface RankingProductsResponse {
  rankingProducts: RankingProduct[];
}

export interface ColdProduct {
  code: string;
  productName: string;
  currentStock: number | string;
  variantAttributes: { attribute: string; value: string }[];
}

export interface ColdProductsResponse {
  coldProducts: ColdProduct[];
}
