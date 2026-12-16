import { formatShortDate } from '@/lib/date-utils';
import type { SalesSummaryResponse, StatsPeriod } from '../interfaces/dashboard-stats.interface';
import type { DashboardPeriodOption } from '../interfaces/dashboard-view.interface';

export const DASHBOARD_MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
] as const;

export const toDashboardNumber = (value: number | string | undefined) => Number(value ?? 0);

export const getSelectedPeriodLabel = (option: DashboardPeriodOption, year: number, month: number) => {
  if (option === 'historical') return 'Histórico';
  if (option === 'annual') return `Año ${year}`;
  return `${DASHBOARD_MONTHS[month - 1]} ${year}`;
};

export const getSalesPeriodLabel = (response: SalesSummaryResponse | undefined, fallback: string) => {
  const range = response?._metadata.range;
  return range ? `${formatShortDate(range.start)} – ${formatShortDate(range.end)}` : fallback;
};

export const createStatsPeriod = (option: DashboardPeriodOption, year: number, month: number): StatsPeriod => {
  if (option === 'historical') return { view: 'historical' };
  if (option === 'annual') return { view: 'annual', year };
  return { view: 'monthly', year, month };
};

export const createComparisonPeriod = (
  option: DashboardPeriodOption,
  year: number,
  month: number
): StatsPeriod | undefined => {
  if (year <= 2020) return undefined;
  if (option === 'annual') return { view: 'annual', year: year - 1 };
  if (option === 'monthly') return { view: 'monthly', year: year - 1, month };
  return undefined;
};
