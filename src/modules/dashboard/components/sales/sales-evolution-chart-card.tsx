import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatCurrency } from '@/lib/currency';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardChartPoint } from '../../interfaces/ui';
import { DashboardError } from '../common/dashboard-error';
import { PeriodCardTitle } from '../common/period-card-title';

interface Props {
  data: DashboardChartPoint[];
  period: string;
  currentSeriesLabel: string;
  comparisonSeriesLabel?: string;
  isPending: boolean;
  isError: boolean;
}

export const SalesEvolutionChartCard = ({
  data,
  period,
  currentSeriesLabel,
  comparisonSeriesLabel,
  isPending,
  isError
}: Props) => (
  <Card>
    <CardHeader>
      <PeriodCardTitle title="Evolución de ingresos" period={period} />
    </CardHeader>
    <CardContent>
      {isPending ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Cargando evolución…</p>
      ) : isError ? (
        <DashboardError message="No se pudo cargar la evolución." />
      ) : data.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No hay datos para este período.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: 12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} tickMargin={8} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(value: number) => formatCurrency(value)} width={88} />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                contentStyle={{ fontSize: '0.75rem', padding: '0.375rem 0.625rem', borderRadius: '0.5rem' }}
                labelStyle={{ fontSize: '0.75rem', marginBottom: '0.125rem' }}
                itemStyle={{ padding: 0 }}
              />
              <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '0.25rem' }} iconSize={9} />
              <Line
                type="monotone"
                dataKey="current"
                name={currentSeriesLabel}
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />
              {comparisonSeriesLabel && (
                <Line
                  type="monotone"
                  dataKey="previous"
                  name={comparisonSeriesLabel}
                  stroke="var(--chart-2)"
                  strokeDasharray="5 4"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </CardContent>
  </Card>
);
