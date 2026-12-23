import { getSalesSummary } from '../api/dashboard.api';
import type { SalesStatsPeriod } from '../interfaces/api';

export const getSalesSummaryAction = async ({ period }: { period: SalesStatsPeriod }) => {
  return await getSalesSummary(period);
};
