import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { CalendarDays } from 'lucide-react';
import { useId, useState, type FocusEventHandler, type Ref } from 'react';
import { FormErrorMessage } from '../form-error-message';

interface Props {
  label: string;
  value?: Date;
  onChange: (date?: Date) => void;
  error?: string;
  name?: string;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
}

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'long'
  }).format(date);

export const DatePickerField = ({ label, value, onChange, error, name, onBlur, ref }: Props) => {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            ref={ref}
            name={name}
            type="button"
            variant="outline"
            onBlur={onBlur}
            className={cn('w-full justify-start text-left font-normal', !value && 'text-muted-foreground')}
          >
            <CalendarDays className="mr-2 size-4" />
            {value ? formatDate(value) : <span>Seleccionar fecha</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            defaultMonth={value}
            onSelect={(date) => {
              onChange(date);
              setOpen(false);
            }}
            className="pointer-events-auto"
          />
          <div className="flex justify-end border-t p-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={!value}
              onClick={() => {
                onChange(undefined);
                setOpen(false);
              }}
            >
              Limpiar fecha
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      {error && <FormErrorMessage text={error} />}
    </div>
  );
};
