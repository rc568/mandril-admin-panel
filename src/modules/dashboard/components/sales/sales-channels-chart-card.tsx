import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { SALES_CHANNEL_CONFIG } from '@/modules/orders/constants/order.constants';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency } from '@/lib/currency';
import type { SalesChannelStat } from '../../interfaces/dashboard-stats.interface';
import { DashboardError } from '../common/dashboard-error';
import { PeriodCardTitle } from '../common/period-card-title';

interface Props {
  channels: SalesChannelStat[];
  period: string;
  isLoading: boolean;
  isError: boolean;
}

export const SalesChannelsChartCard = ({ channels, period, isLoading, isError }: Props) => (
  <Card>
    <CardHeader>
      <PeriodCardTitle title="Ingresos por canal" period={period} />
    </CardHeader>
    <CardContent>
      {isLoading ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Cargando canales…</p>
      ) : isError ? (
        <DashboardError message="No se pudieron cargar los canales." />
      ) : channels.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No hay canales para este período.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={channels} layout="vertical" margin={{ top: 4, right: 20, left: 12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(value: number) => formatCurrency(value)} />
              <YAxis type="category" dataKey="label" width={100} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
              <Bar dataKey="totalRevenue" name="Ingresos netos" radius={[0, 4, 4, 0]}>
                {channels.map((channel, index) => (
                  <Cell
                    key={channel.label}
                    fill={SALES_CHANNEL_CONFIG[channel.label]?.chartColor ?? `var(--chart-${(index % 5) + 1})`}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </CardContent>
  </Card>
);
