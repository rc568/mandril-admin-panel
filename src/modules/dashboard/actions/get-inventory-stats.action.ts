import { getInventoryStats } from '../api/dashboard.api';

export const getInventoryStatsAction = async () => {
  return await getInventoryStats();
};
