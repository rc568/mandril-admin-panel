import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { DashboardPeriodOption } from '../interfaces/dashboard-view.interface';
import { DASHBOARD_MONTHS } from '../utils/dashboard.utils';

interface Props {
  option: DashboardPeriodOption;
  year: number;
  month: number;
  onOptionChange: (option: DashboardPeriodOption) => void;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
}

const currentYear = new Date().getFullYear();

export const DashboardPeriodFilter = ({ option, year, month, onOptionChange, onYearChange, onMonthChange }: Props) => (
  <div className="flex flex-wrap items-center gap-2">
    <Select value={option} onValueChange={(value) => onOptionChange(value as DashboardPeriodOption)}>
      <SelectTrigger aria-label="Período de estadísticas">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="monthly">Mensual</SelectItem>
        <SelectItem value="annual">Anual</SelectItem>
        <SelectItem value="historical">Histórico</SelectItem>
      </SelectContent>
    </Select>
    {option !== 'historical' && (
      <Select value={String(year)} onValueChange={(value) => onYearChange(Number(value))}>
        <SelectTrigger aria-label="Año">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: currentYear - 2019 }, (_, index) => currentYear - index).map((value) => (
            <SelectItem key={value} value={String(value)}>
              {value}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )}
    {option === 'monthly' && (
      <Select value={String(month)} onValueChange={(value) => onMonthChange(Number(value))}>
        <SelectTrigger aria-label="Mes">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DASHBOARD_MONTHS.map((label, index) => (
            <SelectItem key={label} value={String(index + 1)}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )}
  </div>
);
