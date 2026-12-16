import { formatCurrency } from '@/lib/currency';
import type { InventoryStats } from '../../interfaces/dashboard-stats.interface';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { DashboardError } from '../common/dashboard-error';
import { DashboardStatCard } from '../common/dashboard-stat-card';

interface Props {
  inventory?: InventoryStats;
  isError: boolean;
}

export const InventorySummarySection = ({ inventory, isError }: Props) => (
  <section className="space-y-3">
    <h2 className="text-lg font-semibold">Inventario</h2>
    {isError ? (
      <DashboardError message="No se pudo cargar el resumen de inventario." />
    ) : (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          title="Variantes registradas"
          value={inventory ? toDashboardNumber(inventory.productsCount).toLocaleString('es-PE') : '—'}
        />
        <DashboardStatCard
          title="Variantes activas"
          value={inventory ? toDashboardNumber(inventory.active).toLocaleString('es-PE') : '—'}
        />
        <DashboardStatCard
          title="Variantes sin stock"
          value={inventory ? toDashboardNumber(inventory.outOfStock).toLocaleString('es-PE') : '—'}
        />
        <DashboardStatCard
          title="Valor del inventario al costo"
          value={inventory ? formatCurrency(toDashboardNumber(inventory.totalCapital)) : '—'}
        />
      </div>
    )}
  </section>
);
