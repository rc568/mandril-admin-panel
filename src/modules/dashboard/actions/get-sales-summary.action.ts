import { getSalesSummary } from '../api/dashboard.api';
import type { StatsPeriod } from '../interfaces/api';

export const getSalesSummaryAction = async ({ period }: { period: StatsPeriod }) => {
  return await getSalesSummary(period);
};
