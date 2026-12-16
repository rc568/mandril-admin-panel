import type { DashboardChartPoint, UseDashboardChartDataParams } from '../interfaces/dashboard-view.interface';
import { DASHBOARD_MONTHS, toDashboardNumber } from '../utils/dashboard.utils';

export const useDashboardChartData = ({
  evolution,
  comparisonEvolution,
  periodOption
}: UseDashboardChartDataParams): DashboardChartPoint[] => {
  return evolution.map((point) => {
    const date = new Date(point.period);
    const key =
      periodOption === 'annual'
        ? date.getMonth()
        : periodOption === 'monthly'
          ? date.getDate()
          : date.toISOString().slice(0, 10);
    const comparison = comparisonEvolution.find((item) => {
      const comparisonDate = new Date(item.period);
      return (periodOption === 'annual' ? comparisonDate.getMonth() : comparisonDate.getDate()) === key;
    });

    return {
      label:
        periodOption === 'annual'
          ? DASHBOARD_MONTHS[date.getMonth()]
          : periodOption === 'monthly'
            ? String(date.getDate())
            : date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }),
      current: toDashboardNumber(point.totalRevenue),
      previous: comparison ? toDashboardNumber(comparison.totalRevenue) : null
    };
  });
};
