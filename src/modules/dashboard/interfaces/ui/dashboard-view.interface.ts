import type { SalesEvolutionPoint } from '../api';

export type DashboardPeriodOption = 'monthly' | 'annual' | 'historical' | 'range';
export type DashboardPresetPeriodOption = Exclude<DashboardPeriodOption, 'range'>;

export interface DashboardChartPoint {
  label: string;
  current: number;
  previous: number | null;
}

export interface UseDashboardChartDataParams {
  evolution: SalesEvolutionPoint[];
  comparisonEvolution: SalesEvolutionPoint[];
  periodOption: DashboardPeriodOption;
}
