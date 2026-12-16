import { Badge } from '@/components/ui/badge';
import { CardTitle } from '@/components/ui/card';

interface Props {
  title: string;
  period: string;
}

export const PeriodCardTitle = ({ title, period }: Props) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <CardTitle>{title}</CardTitle>
    <Badge variant="secondary" className="font-normal text-muted-foreground">
      {period}
    </Badge>
  </div>
);
