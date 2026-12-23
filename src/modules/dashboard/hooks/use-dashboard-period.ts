import { useState } from 'react';
import { formatDateToInputValue, toBusinessDateBoundaryIso } from '@/lib/date-utils';
import type { DashboardPeriodOption, DashboardPresetPeriodOption } from '../interfaces/ui';
import { createComparisonPeriod, createStatsPeriod, getSelectedPeriodLabel } from '../utils/dashboard.utils';

const currentDate = new Date();

export const useDashboardPeriod = () => {
  const [option, setOptionState] = useState<DashboardPeriodOption>('monthly');
  const [rankingOption, setRankingOption] = useState<DashboardPresetPeriodOption>('monthly');
  const [year, setYear] = useState(currentDate.getFullYear());
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [startDate, setStartDate] = useState(
    formatDateToInputValue(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))
  );
  const [endDate, setEndDate] = useState(formatDateToInputValue(currentDate));
  const isRangeValid = option !== 'range' || (Boolean(startDate && endDate) && startDate <= endDate);
  const rankingPeriod = createStatsPeriod(rankingOption, year, month);
  const salesPeriod =
    option === 'range'
      ? isRangeValid
        ? {
            view: 'range' as const,
            startDate: toBusinessDateBoundaryIso(startDate, 'start')!,
            endDate: toBusinessDateBoundaryIso(endDate, 'end')!
          }
        : undefined
      : rankingPeriod;

  const rangeComparison = () => {
    if (option !== 'range' || !isRangeValid) return undefined;
    const dayMs = 24 * 60 * 60 * 1000;
    const rangeLength =
      Math.round((new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) / dayMs) + 1;
    const previousEnd = new Date(`${startDate}T00:00:00`);
    previousEnd.setDate(previousEnd.getDate() - 1);
    const previousStart = new Date(previousEnd);
    previousStart.setDate(previousStart.getDate() - rangeLength + 1);
    return {
      view: 'range' as const,
      startDate: toBusinessDateBoundaryIso(formatDateToInputValue(previousStart), 'start')!,
      endDate: toBusinessDateBoundaryIso(formatDateToInputValue(previousEnd), 'end')!
    };
  };

  const setOption = (nextOption: DashboardPeriodOption) => {
    setOptionState(nextOption);
    if (nextOption !== 'range') setRankingOption(nextOption);
  };

  return {
    option,
    setOption,
    year,
    setYear,
    month,
    setMonth,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    isRangeValid,
    period: salesPeriod,
    rankingPeriod,
    comparisonPeriod: option === 'range' ? rangeComparison() : createComparisonPeriod(rankingOption, year, month),
    selectedPeriodLabel: option === 'range' ? 'Rango personalizado' : getSelectedPeriodLabel(option, year, month),
    rankingPeriodLabel: getSelectedPeriodLabel(rankingOption, year, month)
  };
};
