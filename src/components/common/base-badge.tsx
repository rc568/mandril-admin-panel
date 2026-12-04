import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const DEFAULT_BADGE_CLASSNAME = 'bg-gray-100 text-gray-800';
const VARIANT_ATTRIBUTE_BADGE_CLASSNAME = 'bg-amber-200 text-primary';

type BaseBadgeProps = {
  label: string;
  variant?: 'default' | 'variantAttribute';
  className?: string;
};

export const BaseBadge = ({ label, variant = 'default', className }: BaseBadgeProps) => {
  const variantClassName = variant === 'variantAttribute' ? VARIANT_ATTRIBUTE_BADGE_CLASSNAME : DEFAULT_BADGE_CLASSNAME;

  return <Badge className={cn(variantClassName, className)}>{label}</Badge>;
};
