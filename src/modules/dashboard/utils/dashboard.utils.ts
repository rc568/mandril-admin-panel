import { formatShortDate } from '@/lib/date-utils';
import { DASHBOARD_MONTHS, MINIMUM_YEAR } from '../constants/dashboard.constants';
import type { SalesSummaryResponse, StatsPeriod } from '../interfaces/api';
import type { DashboardPresetPeriodOption } from '../interfaces/ui';

export const toDashboardNumber = (value: number | string | undefined) => Number(value ?? 0);

export const getSelectedPeriodLabel = (option: DashboardPresetPeriodOption, year: number, month: number) => {
  if (option === 'historical') return 'Histórico';
  if (option === 'annual') return `Año ${year}`;
  return `${DASHBOARD_MONTHS[month - 1]} ${year}`;
};

export const getSalesPeriodLabel = (response: SalesSummaryResponse | undefined, fallback: string) => {
  const range = response?._metadata.range;
  return range ? `${formatShortDate(range.start)} – ${formatShortDate(range.end)}` : fallback;
};

export const createStatsPeriod = (option: DashboardPresetPeriodOption, year: number, month: number): StatsPeriod => {
  if (option === 'historical') return { view: 'historical' };
  if (option === 'annual') return { view: 'annual', year };
  return { view: 'monthly', year, month };
};

export const createComparisonPeriod = (
  option: DashboardPresetPeriodOption,
  year: number,
  month: number
): StatsPeriod | undefined => {
  if (year <= MINIMUM_YEAR) return undefined;
  if (option === 'annual') return { view: 'annual', year: year - 1 };
  if (option === 'monthly') return { view: 'monthly', year: year - 1, month };
  return undefined;
};
