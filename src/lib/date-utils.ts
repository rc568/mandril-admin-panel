const BUSINESS_TIME_ZONE = 'America/Lima';
const BUSINESS_TIME_ZONE_OFFSET = '-05:00';

export const formatDate = (isoString: string) => {
  const date = new Date(isoString);

  return Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: BUSINESS_TIME_ZONE
  }).format(date);
};

export const formatDateInputInBusinessTimeZone = (isoString?: string | null) => {
  if (!isoString) return '';

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const part = (type: 'year' | 'month' | 'day') => parts.find((item) => item.type === type)?.value ?? '';

  return `${part('year')}-${part('month')}-${part('day')}`;
};

export const parseDateInputInBusinessTimeZone = (isoString?: string | null) => {
  const dateInput = formatDateInputInBusinessTimeZone(isoString);
  if (!dateInput) return undefined;

  const [year, month, day] = dateInput.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const formatDateToInputValue = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const toBusinessDateBoundaryIso = (date: string, boundary: 'start' | 'end') => {
  if (!date) return null;

  const time = boundary === 'start' ? '00:00:00.000' : '23:59:59.999';
  return new Date(`${date}T${time}${BUSINESS_TIME_ZONE_OFFSET}`).toISOString();
};

export const formatLongDate = (date: string | Date) => {
  return Intl.DateTimeFormat('es-PE', {
    dateStyle: 'long'
  }).format(new Date(date));
};

export const formatShortDate = (date: string | Date) => {
  return Intl.DateTimeFormat('es-PE', {
    dateStyle: 'short'
  }).format(new Date(date));
};
