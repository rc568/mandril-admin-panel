import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useId, type ComponentProps } from 'react';
import { FormErrorMessage } from '../form-error-message';

type Props = Omit<ComponentProps<typeof Switch>, 'checked' | 'onCheckedChange' | 'id'> & {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  error?: string;
  id?: string;
};

export const SwitchField = ({ label, checked, onCheckedChange, error, id: customId, className, ...props }: Props) => {
  const generatedId = useId();
  const id = customId ?? generatedId;

  return (
    <div className={cn('space-y-1', className)}>
      <div className="inline-flex items-center gap-2">
        <Label htmlFor={id} className="cursor-pointer text-sm font-medium text-foreground">
          {label}
        </Label>
        <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} {...props} />
      </div>
      {error && <FormErrorMessage text={error} />}
    </div>
  );
};
