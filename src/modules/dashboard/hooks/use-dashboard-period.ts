import { useState } from 'react';
import type { DashboardPeriodOption } from '../interfaces/dashboard-view.interface';
import { createComparisonPeriod, createStatsPeriod, getSelectedPeriodLabel } from '../utils/dashboard.utils';

const currentDate = new Date();

export const useDashboardPeriod = () => {
  const [option, setOption] = useState<DashboardPeriodOption>('monthly');
  const [year, setYear] = useState(currentDate.getFullYear());
  const [month, setMonth] = useState(currentDate.getMonth() + 1);

  return {
    option,
    setOption,
    year,
    setYear,
    month,
    setMonth,
    period: createStatsPeriod(option, year, month),
    comparisonPeriod: createComparisonPeriod(option, year, month),
    selectedPeriodLabel: getSelectedPeriodLabel(option, year, month)
  };
};
