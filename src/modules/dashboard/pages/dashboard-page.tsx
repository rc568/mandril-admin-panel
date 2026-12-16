import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatPercentage } from '@/lib/currency';
import { useDashboardStats } from '@/hooks/query/dashboard/useDashboardStats';
import type { StatsPeriod } from '../interfaces/dashboard-stats.interface';
import { useState } from 'react';

const numberValue = (value: number | string | undefined) => Number(value ?? 0);
const currentYear = new Date().getFullYear();

const StatCard = ({ title, value, caption }: { title: string; value: string; caption?: string }) => (
  <Card>
    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle></CardHeader>
    <CardContent><p className="text-2xl font-bold">{value}</p>{caption && <p className="mt-1 text-xs text-muted-foreground">{caption}</p>}</CardContent>
  </Card>
);

const DashboardError = ({ message }: { message: string }) => <p className="py-8 text-center text-sm text-destructive">{message}</p>;

export const DashboardPage = () => {
  const [periodOption, setPeriodOption] = useState('monthly');
  const [year, setYear] = useState(currentYear);
  const period: StatsPeriod = periodOption === 'historical' ? { view: 'historical' } : periodOption === 'annual' ? { view: 'annual', year } : { view: 'monthly', year, month: new Date().getMonth() + 1 };
  const { inventory, sales, ranking, coldProducts } = useDashboardStats(period);
  const inventoryData = inventory.data?.inventory;
  const summary = sales.data?.summary;
  const evolution = sales.data?.evolutionChart.data ?? [];
  const channels = sales.data?.distributionChart.data ?? [];
  const maxRevenue = Math.max(1, ...channels.map((channel) => numberValue(channel.totalRevenue)));
  const lineValues = evolution.map((point) => numberValue(point.totalRevenue));
  const maxLineValue = Math.max(1, ...lineValues);
  const linePoints = lineValues.map((value, index) => `${evolution.length < 2 ? 50 : 24 + (index / (evolution.length - 1)) * 452},${176 - (value / maxLineValue) * 150}`).join(' ');

  return (
    <main className="space-y-6 p-4 md:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm text-muted-foreground">Resumen de ventas e inventario</p></div>
        <div className="flex items-center gap-2">
          <Select value={periodOption} onValueChange={setPeriodOption}>
            <SelectTrigger aria-label="Período de estadísticas"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="monthly">Mes actual</SelectItem><SelectItem value="annual">Año actual</SelectItem><SelectItem value="historical">Histórico</SelectItem></SelectContent>
          </Select>
          {periodOption !== 'historical' && <Select value={String(year)} onValueChange={(value) => setYear(Number(value))}>
            <SelectTrigger aria-label="Año"><SelectValue /></SelectTrigger><SelectContent>{Array.from({ length: 5 }, (_, index) => currentYear - index).map((value) => <SelectItem key={value} value={String(value)}>{value}</SelectItem>)}</SelectContent>
          </Select>}
        </div>
      </header>

      <section aria-label="Resumen de ventas" className="space-y-3">
        <h2 className="text-lg font-semibold">Ventas</h2>
        {sales.isError ? <DashboardError message="No se pudo cargar el resumen de ventas." /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard title="Ingresos netos" value={summary ? formatCurrency(numberValue(summary.totalRevenue)) : '—'} caption="Retornos descontados" />
          <StatCard title="Utilidad neta" value={summary ? formatCurrency(numberValue(summary.totalProfit)) : '—'} />
          <StatCard title="Margen" value={summary ? formatPercentage(numberValue(summary.profitMargin)) : '—'} />
          <StatCard title="Costo" value={summary ? formatCurrency(numberValue(summary.totalCost)) : '—'} />
          <StatCard title="Operaciones completadas" value={summary ? numberValue(summary.ordersCount).toLocaleString('es-PE') : '—'} caption="Incluye órdenes de retorno" />
        </div>}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card><CardHeader><CardTitle>Evolución de ingresos</CardTitle></CardHeader><CardContent>
          {sales.isLoading ? <p className="py-16 text-center text-sm text-muted-foreground">Cargando evolución…</p> : sales.isError ? <DashboardError message="No se pudo cargar la evolución." /> : evolution.length === 0 ? <p className="py-16 text-center text-sm text-muted-foreground">No hay datos para este período.</p> : <div className="h-56 w-full">
            <svg viewBox="0 0 500 200" className="h-full w-full overflow-visible" role="img" aria-label="Gráfico de línea de ingresos netos por período" preserveAspectRatio="none">
              {[0, 1, 2, 3].map((line) => <line key={line} x1="24" x2="476" y1={26 + line * 50} y2={26 + line * 50} stroke="currentColor" className="text-border" strokeDasharray="3 4" />)}
              {lineValues.length > 1 && <polyline points={linePoints} fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
              {lineValues.map((value, index) => { const x = evolution.length < 2 ? 250 : 24 + (index / (evolution.length - 1)) * 452; const y = 176 - (value / maxLineValue) * 150; return <circle key={evolution[index].period} cx={x} cy={y} r="3" fill="hsl(var(--primary))"><title>{new Date(evolution[index].period).toLocaleDateString('es-PE')}: {formatCurrency(value)}</title></circle>; })}
            </svg>
            <div className="flex justify-between text-xs text-muted-foreground"><span>{evolution[0]?.period ? new Date(evolution[0].period).toLocaleDateString('es-PE') : ''}</span><span>{evolution.at(-1)?.period ? new Date(evolution.at(-1)!.period).toLocaleDateString('es-PE') : ''}</span></div>
          </div>}
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Ingresos por canal</CardTitle></CardHeader><CardContent>
          {sales.isLoading ? <p className="py-16 text-center text-sm text-muted-foreground">Cargando canales…</p> : sales.isError ? <DashboardError message="No se pudieron cargar los canales." /> : channels.length === 0 ? <p className="py-16 text-center text-sm text-muted-foreground">No hay canales para este período.</p> : <div className="space-y-4">{channels.map((channel) => <div key={channel.label} className="grid grid-cols-[minmax(5rem,8rem)_1fr_auto] items-center gap-3 text-sm"><span className="truncate" title={channel.label}>{channel.label}</span><div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(0, numberValue(channel.totalRevenue) / maxRevenue * 100)}%` }} /></div><span className="text-right font-medium">{formatCurrency(numberValue(channel.totalRevenue))}</span></div>)}</div>}
        </CardContent></Card>
      </section>

      <section className="space-y-3"><h2 className="text-lg font-semibold">Inventario</h2>{inventory.isError ? <DashboardError message="No se pudo cargar el resumen de inventario." /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Variantes registradas" value={inventoryData ? numberValue(inventoryData.productsCount).toLocaleString('es-PE') : '—'} />
        <StatCard title="Variantes activas" value={inventoryData ? numberValue(inventoryData.active).toLocaleString('es-PE') : '—'} />
        <StatCard title="Variantes sin stock" value={inventoryData ? numberValue(inventoryData.outOfStock).toLocaleString('es-PE') : '—'} />
        <StatCard title="Valor del inventario al costo" value={inventoryData ? formatCurrency(numberValue(inventoryData.totalCapital)) : '—'} />
      </div>}</section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card><CardHeader><CardTitle>Productos más vendidos</CardTitle></CardHeader><CardContent>
          {ranking.isError ? <DashboardError message="No se pudo cargar el ranking." /> : <Table><TableHeader><TableRow><TableHead>Producto / variante</TableHead><TableHead className="text-right">Unidades</TableHead><TableHead className="text-right">Ingresos</TableHead></TableRow></TableHeader><TableBody>{ranking.data?.rankingProducts.map((product) => <TableRow key={product.variantId}><TableCell><p className="font-medium">{product.productName}</p><p className="text-xs text-muted-foreground">{product.code}{product.variantAttributes?.length ? ` · ${product.variantAttributes.map((attribute) => attribute.value).join(' / ')}` : ''}</p></TableCell><TableCell className="text-right">{numberValue(product.totalQuantitySold).toLocaleString('es-PE')}</TableCell><TableCell className="text-right">{formatCurrency(numberValue(product.totalRevenue))}</TableCell></TableRow>)}</TableBody></Table>}
          {!ranking.isLoading && !ranking.isError && !ranking.data?.rankingProducts.length && <p className="py-6 text-center text-sm text-muted-foreground">No hay ventas registradas en este período.</p>}
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Variantes sin ventas registradas</CardTitle></CardHeader><CardContent>
          {coldProducts.isError ? <DashboardError message="No se pudo cargar la lista de variantes." /> : <Table><TableHeader><TableRow><TableHead>Producto / variante</TableHead><TableHead className="text-right">Stock disponible</TableHead></TableRow></TableHeader><TableBody>{coldProducts.data?.coldProducts.map((product) => <TableRow key={product.code}><TableCell><p className="font-medium">{product.productName}</p><p className="text-xs text-muted-foreground">{product.code}{product.variantAttributes?.length ? ` · ${product.variantAttributes.map((attribute) => attribute.value).join(' / ')}` : ''}</p></TableCell><TableCell className="text-right">{numberValue(product.currentStock).toLocaleString('es-PE')}</TableCell></TableRow>)}</TableBody></Table>}
          {!coldProducts.isLoading && !coldProducts.isError && !coldProducts.data?.coldProducts.length && <p className="py-6 text-center text-sm text-muted-foreground">No hay variantes para mostrar.</p>}
        </CardContent></Card>
      </section>
    </main>
  );
};
