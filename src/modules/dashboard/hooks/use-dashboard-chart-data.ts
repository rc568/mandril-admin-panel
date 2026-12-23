import { DASHBOARD_MONTHS } from '../constants/dashboard.constants';
import type { DashboardChartPoint, UseDashboardChartDataParams } from '../interfaces/ui';
import { toDashboardNumber } from '../utils/dashboard.utils';

export const useDashboardChartData = ({
  evolution,
  comparisonEvolution,
  periodOption
}: UseDashboardChartDataParams): DashboardChartPoint[] => {
  return evolution.map((point, index) => {
    const date = new Date(point.period);
    const key =
      periodOption === 'annual'
        ? date.getMonth()
        : periodOption === 'monthly'
          ? date.getDate()
          : date.toISOString().slice(0, 10);
    const comparison =
      periodOption === 'range'
        ? comparisonEvolution[index]
        : comparisonEvolution.find((item) => {
            const comparisonDate = new Date(item.period);
            return (periodOption === 'annual' ? comparisonDate.getMonth() : comparisonDate.getDate()) === key;
          });

    return {
      label:
        periodOption === 'annual'
          ? DASHBOARD_MONTHS[date.getMonth()]
          : periodOption === 'monthly'
            ? new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short' }).format(date)
            : periodOption === 'range'
              ? new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short' }).format(date)
              : String(date.getFullYear()),
      current: toDashboardNumber(point.totalRevenue),
      previous: comparison ? toDashboardNumber(comparison.totalRevenue) : null
    };
  });
};
