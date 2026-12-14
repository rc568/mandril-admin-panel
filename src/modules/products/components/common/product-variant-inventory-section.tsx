import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ReactNode } from 'react';

interface Props {
  availableQuantity: number;
  action?: ReactNode;
  description: string;
}

export const ProductVariantInventorySection = ({ availableQuantity, action, description }: Props) => {
  return (
    <section className="space-y-2">
      <Label asChild className="text-sm font-medium text-foreground">
        <span>Stock disponible</span>
      </Label>
      <div className="flex items-center justify-start gap-2">
        <div className="flex-1">
          <Input
            type="number"
            value={availableQuantity}
            readOnly
            className="text-muted-foreground"
            endAdornment="und"
          />
        </div>
        {action}
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </section>
  );
};
