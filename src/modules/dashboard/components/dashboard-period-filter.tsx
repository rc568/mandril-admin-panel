import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDateToInputValue, formatShortDate } from '@/lib/date-utils';
import { CalendarDays, ChartNoAxesCombined } from 'lucide-react';
import { DASHBOARD_MONTHS, MINIMUM_YEAR } from '../constants/dashboard.constants';
import type { DashboardPeriodOption } from '../interfaces/ui';

interface Props {
  option: DashboardPeriodOption;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  isRangeValid: boolean;
  onOptionChange: (option: DashboardPeriodOption) => void;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
}

const currentYear = new Date().getFullYear();
const today = new Date();

const parseDateInput = (value: string) => {
  if (!value) return undefined;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

interface DateFilterButtonProps {
  label: string;
  value: string;
  disabledDate?: (date: Date) => boolean;
  onChange: (value: string) => void;
}

const DateFilterButton = ({ label, value, disabledDate, onChange }: DateFilterButtonProps) => {
  const selectedDate = parseDateInput(value);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={`${label}: ${selectedDate ? formatShortDate(selectedDate) : 'seleccionar fecha'}`}
          className="h-9 w-full justify-start gap-2 px-3 font-normal sm:w-[174px]"
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="text-muted-foreground">{label}</span>
          <span className="truncate font-medium text-foreground">
            {selectedDate ? formatShortDate(selectedDate) : 'Elegir fecha'}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate}
          captionLayout="dropdown"
          startMonth={new Date(MINIMUM_YEAR, 0)}
          endMonth={today}
          disabled={(date) => date > today || Boolean(disabledDate?.(date))}
          onSelect={(date) => {
            if (date) onChange(formatDateToInputValue(date));
          }}
          className="pointer-events-auto"
        />
      </PopoverContent>
    </Popover>
  );
};

export const DashboardPeriodFilter = ({
  option,
  year,
  month,
  startDate,
  endDate,
  isRangeValid,
  onOptionChange,
  onYearChange,
  onMonthChange,
  onStartDateChange,
  onEndDateChange
}: Props) => (
  <Card className="w-full gap-0 py-0 lg:w-auto">
    <CardHeader className="flex flex-row items-center gap-2 border-b px-3 py-2.5">
      <ChartNoAxesCombined className="size-4 text-primary" aria-hidden="true" />
      <CardTitle className="text-sm font-medium">Período de análisis</CardTitle>
    </CardHeader>
    <CardContent className="flex flex-wrap items-center gap-2 px-3 py-3 lg:flex-nowrap">
      <Select value={option} onValueChange={(value) => onOptionChange(value as DashboardPeriodOption)}>
        <SelectTrigger className="h-9 w-full sm:w-[190px]" aria-label="Período de estadísticas">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="monthly">Mes específico</SelectItem>
          <SelectItem value="annual">Año específico</SelectItem>
          <SelectItem value="historical">Histórico</SelectItem>
          <SelectItem value="range">Rango personalizado</SelectItem>
        </SelectContent>
      </Select>

      {(option === 'monthly' || option === 'annual') && (
        <Select value={String(year)} onValueChange={(value) => onYearChange(Number(value))}>
          <SelectTrigger className="h-9 w-full sm:w-[112px]" aria-label="Año">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: currentYear - MINIMUM_YEAR + 1 }, (_, index) => currentYear - index).map((value) => (
              <SelectItem key={value} value={String(value)}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {option === 'monthly' && (
        <Select value={String(month)} onValueChange={(value) => onMonthChange(Number(value))}>
          <SelectTrigger className="h-9 w-full sm:w-[150px]" aria-label="Mes">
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

      {option === 'range' && (
        <>
          <DateFilterButton
            label="Desde"
            value={startDate}
            disabledDate={(date) => Boolean(endDate && date > parseDateInput(endDate)!)}
            onChange={onStartDateChange}
          />
          <DateFilterButton
            label="Hasta"
            value={endDate}
            disabledDate={(date) => Boolean(startDate && date < parseDateInput(startDate)!)}
            onChange={onEndDateChange}
          />
        </>
      )}

      {option === 'historical' && (
        <p className="px-2 text-sm text-muted-foreground">Desde el inicio de los registros</p>
      )}

      {option === 'range' && !isRangeValid && (
        <p className="basis-full text-xs text-destructive">Selecciona un rango de fechas válido.</p>
      )}
    </CardContent>
  </Card>
);
