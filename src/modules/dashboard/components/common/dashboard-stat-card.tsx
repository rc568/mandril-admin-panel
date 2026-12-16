import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  title: string;
  value: string;
  caption?: string;
  period?: string;
}

export const DashboardStatCard = ({ title, value, caption, period }: Props) => (
  <Card>
    <CardHeader className="pb-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {period && (
          <Badge variant="secondary" className="font-normal text-muted-foreground">
            {period}
          </Badge>
        )}
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-2xl font-bold">{value}</p>
      {caption && <p className="mt-1 text-xs text-muted-foreground">{caption}</p>}
    </CardContent>
  </Card>
);
