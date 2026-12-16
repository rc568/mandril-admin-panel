import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDashboardStats } from '@/hooks/query/dashboard/useDashboardStats';
import { formatCurrency, formatPercentage } from '@/lib/currency';
import { formatShortDate } from '@/lib/date-utils';
import { SALES_CHANNEL_CONFIG } from '@/modules/orders/constants/order.constants';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import type { StatsPeriod } from '../interfaces/dashboard-stats.interface';

const numberValue = (value: number | string | undefined) => Number(value ?? 0);
const currentYear = new Date().getFullYear();
const months = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

const StatCard = ({
  title,
  value,
  caption,
  period
}: {
  title: string;
  value: string;
  caption?: string;
  period?: string;
}) => (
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

const PeriodCardTitle = ({ title, period }: { title: string; period: string }) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <CardTitle>{title}</CardTitle>
    <Badge variant="secondary" className="font-normal text-muted-foreground">
      {period}
    </Badge>
  </div>
);

const DashboardError = ({ message }: { message: string }) => (
  <p className="py-8 text-center text-sm text-destructive">{message}</p>
);

export const DashboardPage = () => {
  const [periodOption, setPeriodOption] = useState('monthly');
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const period: StatsPeriod =
    periodOption === 'historical'
      ? { view: 'historical' }
      : periodOption === 'annual'
        ? { view: 'annual', year }
        : { view: 'monthly', year, month };
  const comparisonPeriod: StatsPeriod | undefined =
    periodOption === 'annual' && year > 2020
      ? { view: 'annual', year: year - 1 }
      : periodOption === 'monthly' && year > 2020
        ? { view: 'monthly', year: year - 1, month }
        : undefined;
  const { inventory, sales, salesComparison, ranking, coldProducts } = useDashboardStats(period, comparisonPeriod);
  const inventoryData = inventory.data?.inventory;
  const summary = sales.data?.summary;
  const evolution = sales.data?.evolutionChart.data ?? [];
  const channels = sales.data?.distributionChart.data ?? [];
  const comparisonEvolution = salesComparison.data?.evolutionChart.data ?? [];
  const selectedPeriodLabel =
    periodOption === 'historical'
      ? 'Histórico'
      : periodOption === 'annual'
        ? `Año ${year}`
        : `${months[month - 1]} ${year}`;
  const salesPeriodLabel = sales.data?._metadata.range
    ? `${formatShortDate(sales.data._metadata.range.start)} – ${formatShortDate(sales.data._metadata.range.end)}`
    : selectedPeriodLabel;
  const chartData = evolution.map((point) => {
    const date = new Date(point.period);
    const key =
      periodOption === 'annual'
        ? date.getMonth()
        : periodOption === 'monthly'
          ? date.getDate()
          : date.toISOString().slice(0, 10);
    const previous = comparisonEvolution.find((item) => {
      const previousDate = new Date(item.period);
      return (periodOption === 'annual' ? previousDate.getMonth() : previousDate.getDate()) === key;
    });
    return {
      label:
        periodOption === 'annual'
          ? months[date.getMonth()]
          : periodOption === 'monthly'
            ? String(date.getDate())
            : date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }),
      current: numberValue(point.totalRevenue),
      previous: previous ? numberValue(previous.totalRevenue) : null
    };
  });

  return (
    <main className="space-y-6 p-4 md:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Resumen de ventas e inventario</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={periodOption} onValueChange={setPeriodOption}>
            <SelectTrigger aria-label="Período de estadísticas">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Mensual</SelectItem>
              <SelectItem value="annual">Anual</SelectItem>
              <SelectItem value="historical">Histórico</SelectItem>
            </SelectContent>
          </Select>
          {periodOption !== 'historical' && (
            <Select value={String(year)} onValueChange={(value) => setYear(Number(value))}>
              <SelectTrigger aria-label="Año">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: currentYear - 2019 }, (_, index) => currentYear - index).map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {periodOption === 'monthly' && (
            <Select value={String(month)} onValueChange={(value) => setMonth(Number(value))}>
              <SelectTrigger aria-label="Mes">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((label, index) => (
                  <SelectItem key={label} value={String(index + 1)}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </header>

      <section aria-label="Resumen de ventas" className="space-y-3">
        <h2 className="text-lg font-semibold">Ventas</h2>
        {sales.isError ? (
          <DashboardError message="No se pudo cargar el resumen de ventas." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Ingresos netos"
              value={summary ? formatCurrency(numberValue(summary.totalRevenue)) : '—'}
              caption="Retornos descontados"
              period={salesPeriodLabel}
            />
            <StatCard
              title="Utilidad neta"
              value={summary ? formatCurrency(numberValue(summary.totalProfit)) : '—'}
              period={salesPeriodLabel}
            />
            <StatCard
              title="Margen"
              value={summary ? formatPercentage(numberValue(summary.profitMargin)) : '—'}
              period={salesPeriodLabel}
            />
            <StatCard
              title="Costo"
              value={summary ? formatCurrency(numberValue(summary.totalCost)) : '—'}
              period={salesPeriodLabel}
            />
            <StatCard
              title="Operaciones completadas"
              value={summary ? numberValue(summary.ordersCount).toLocaleString('es-PE') : '—'}
              caption="Incluye órdenes de retorno"
              period={salesPeriodLabel}
            />
          </div>
        )}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <PeriodCardTitle title="Evolución de ingresos" period={salesPeriodLabel} />
          </CardHeader>
          <CardContent>
            {sales.isLoading ? (
              <p className="py-16 text-center text-sm text-muted-foreground">Cargando evolución…</p>
            ) : sales.isError ? (
              <DashboardError message="No se pudo cargar la evolución." />
            ) : evolution.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No hay datos para este período.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: 12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value: number) => formatCurrency(value)}
                      width={88}
                    />
                    <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="current"
                      name={`${periodOption === 'historical' ? 'Histórico' : year} · ingresos`}
                      stroke="var(--chart-1)"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                    {comparisonPeriod && (
                      <Line
                        type="monotone"
                        dataKey="previous"
                        name={`${year - 1} · ingresos`}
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

        <Card>
          <CardHeader>
            <PeriodCardTitle title="Ingresos por canal" period={salesPeriodLabel} />
          </CardHeader>
          <CardContent>
            {sales.isLoading ? (
              <p className="py-16 text-center text-sm text-muted-foreground">Cargando canales…</p>
            ) : sales.isError ? (
              <DashboardError message="No se pudieron cargar los canales." />
            ) : channels.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No hay canales para este período.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={channels} layout="vertical" margin={{ top: 4, right: 20, left: 12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value: number) => formatCurrency(value)}
                    />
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
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Inventario</h2>
        {inventory.isError ? (
          <DashboardError message="No se pudo cargar el resumen de inventario." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Variantes registradas"
              value={inventoryData ? numberValue(inventoryData.productsCount).toLocaleString('es-PE') : '—'}
            />
            <StatCard
              title="Variantes activas"
              value={inventoryData ? numberValue(inventoryData.active).toLocaleString('es-PE') : '—'}
            />
            <StatCard
              title="Variantes sin stock"
              value={inventoryData ? numberValue(inventoryData.outOfStock).toLocaleString('es-PE') : '—'}
            />
            <StatCard
              title="Valor del inventario al costo"
              value={inventoryData ? formatCurrency(numberValue(inventoryData.totalCapital)) : '—'}
            />
          </div>
        )}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <PeriodCardTitle title="Productos más vendidos" period={selectedPeriodLabel} />
          </CardHeader>
          <CardContent>
            {ranking.isError ? (
              <DashboardError message="No se pudo cargar el ranking." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto / variante</TableHead>
                    <TableHead className="text-right">Unidades</TableHead>
                    <TableHead className="text-right">Ingresos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ranking.data?.rankingProducts.map((product) => (
                    <TableRow key={product.variantId}>
                      <TableCell>
                        <p className="font-medium">{product.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.code}
                          {product.variantAttributes?.length
                            ? ` · ${product.variantAttributes.map((attribute) => attribute.value).join(' / ')}`
                            : ''}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        {numberValue(product.totalQuantitySold).toLocaleString('es-PE')}
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(numberValue(product.totalRevenue))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {!ranking.isLoading && !ranking.isError && !ranking.data?.rankingProducts.length && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No hay ventas registradas en este período.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Variantes sin ventas registradas</CardTitle>
          </CardHeader>
          <CardContent>
            {coldProducts.isError ? (
              <DashboardError message="No se pudo cargar la lista de variantes." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto / variante</TableHead>
                    <TableHead className="text-right">Stock disponible</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coldProducts.data?.coldProducts.map((product) => (
                    <TableRow key={product.code}>
                      <TableCell>
                        <p className="font-medium">{product.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.code}
                          {product.variantAttributes?.length
                            ? ` · ${product.variantAttributes.map((attribute) => attribute.value).join(' / ')}`
                            : ''}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        {numberValue(product.currentStock).toLocaleString('es-PE')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {!coldProducts.isLoading && !coldProducts.isError && !coldProducts.data?.coldProducts.length && (
              <p className="py-6 text-center text-sm text-muted-foreground">No hay variantes para mostrar.</p>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
};
