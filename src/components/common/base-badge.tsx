import { Badge } from '@/components/ui/badge';
const DEFAULT_BADGE_CLASSNAME = 'bg-gray-100 text-gray-800';

export const BaseBadge = ({ label, className = DEFAULT_BADGE_CLASSNAME }: { label: string; className: string }) => {
  return <Badge className={className}>{label}</Badge>;
};
