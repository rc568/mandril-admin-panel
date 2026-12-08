import { Button } from '@/components/ui/button';
import { useSupplierOrders, useSuppliers } from '@/hooks/query/supplier-order';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { SupplierOrderDetailsSheet } from '../components/supplier-order-details-sheet';
import { SupplierOrderListFilters } from '../components/supplier-order-list-section/supplier-order-list-filters';
import { SupplierOrderListSection } from '../components/supplier-order-list-section/supplier-order-list-section';
import { useSupplierOrderParams } from '../hooks/useSupplierOrderParams';
import type { SupplierOrder } from '../interfaces/api';

export const SupplierOrdersPage = () => {
  const navigate = useNavigate();
  const { filters, page, setFilter } = useSupplierOrderParams();
  const [selectedOrder, setSelectedOrder] = useState<SupplierOrder | null>(null);
  const { data: suppliersData } = useSuppliers({ page: 1, limit: 96 });
  const { data, isLoading, isFetching, isError, refetch } = useSupplierOrders(filters);

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Órdenes de compra</h1>
          <p className="text-muted-foreground">Registra compras a proveedores y consulta su estado.</p>
        </div>
        <Button type="button" onClick={() => navigate('/compras/crear')}>
          <Plus className="size-4" />
          Crear orden
        </Button>
      </section>

      <SupplierOrderListFilters
        filters={filters}
        suppliers={suppliersData?.suppliers ?? []}
        setFilter={setFilter}
      />

      {isError ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="mb-3 text-sm text-destructive">No se pudieron cargar las órdenes.</p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : isLoading || isFetching || !data ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Cargando órdenes...</p>
      ) : data.orders.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No se encontraron órdenes de compra.
        </div>
      ) : (
        <SupplierOrderListSection
          data={data}
          page={page}
          setFilter={setFilter}
          onSelectOrder={setSelectedOrder}
        />
      )}

      <SupplierOrderDetailsSheet
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      />
    </div>
  );
};
