import { DashboardError } from '../common/dashboard-error';
import { DashboardStatCard } from '../common/dashboard-stat-card';
import type { SalesSummary } from '../../interfaces/dashboard-stats.interface';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { formatCurrency, formatPercentage } from '@/lib/currency';

interface Props {
  summary?: SalesSummary;
  period: string;
  isError: boolean;
}

export const SalesSummarySection = ({ summary, period, isError }: Props) => (
  <section aria-label="Resumen de ventas" className="space-y-3">
    <h2 className="text-lg font-semibold">Ventas</h2>
    {isError ? (
      <DashboardError message="No se pudo cargar el resumen de ventas." />
    ) : (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardStatCard
          title="Ingresos netos"
          value={summary ? formatCurrency(toDashboardNumber(summary.totalRevenue)) : '—'}
          caption="Retornos descontados"
          period={period}
        />
        <DashboardStatCard
          title="Utilidad neta"
          value={summary ? formatCurrency(toDashboardNumber(summary.totalProfit)) : '—'}
          period={period}
        />
        <DashboardStatCard
          title="Margen"
          value={summary ? formatPercentage(toDashboardNumber(summary.profitMargin)) : '—'}
          period={period}
        />
        <DashboardStatCard
          title="Costo"
          value={summary ? formatCurrency(toDashboardNumber(summary.totalCost)) : '—'}
          period={period}
        />
        <DashboardStatCard
          title="Operaciones completadas"
          value={summary ? toDashboardNumber(summary.ordersCount).toLocaleString('es-PE') : '—'}
          caption="Incluye órdenes de retorno"
          period={period}
        />
      </div>
    )}
  </section>
);
