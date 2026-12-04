import { BaseBadge } from '@/components/common/base-badge';
import { CustomPagination } from '@/components/common/custom-pagination';
import { SelectField } from '@/components/common/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSupplierOrders, useSuppliers } from '@/hooks/query/supplier-order';
import { formatDate } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { SupplierOrderDetailsSheet } from '../components/supplier-order-details-sheet';
import {
  SUPPLIER_ORDER_REVIEW_STATUS_CONFIG,
  SUPPLIER_ORDER_STATUS_CONFIG,
  SUPPLIER_ORDER_STATUS_ENTRIES,
  SUPPLIER_ORDER_TYPE_CONFIG
} from '../constants/supplier-order.constants';
import type { SupplierOrder, SupplierOrderStatus } from '../interfaces/api';
import { formatSupplierOrderCurrency } from '../utils/format-supplier-order-currency';

export const SupplierOrdersPage = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(params.get('search') ?? '');
  const [selectedOrder, setSelectedOrder] = useState<SupplierOrder | null>(null);
  const page = Math.max(1, Number(params.get('page')) || 1);
  const status = params.get('status') ?? undefined;
  const supplierId = params.get('supplierId') ?? undefined;
  const type = params.get('type') ?? undefined;
  const currency = params.get('currency') ?? undefined;
  const search = params.get('search')?.trim() || undefined;
  const { data: suppliersData } = useSuppliers({ page: 1, limit: 96 });
  const { data, isLoading, isFetching, isError, refetch } = useSupplierOrders({
    page,
    limit: 24,
    status: status as SupplierOrderStatus | undefined,
    supplierId,
    type: type as 'PURCHASE' | 'COMPENSATION' | undefined,
    currency: currency as 'PEN' | 'USD' | undefined,
    search
  });

  const setFilter = (key: string, value: string) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('page');
      if (value === 'all' || !value) next.delete(key);
      else next.set(key, value);
      return next;
    });
  };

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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex gap-2 sm:col-span-2">
          <Input
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Buscar proveedor, seguimiento o póliza"
            onKeyDown={(event) => event.key === 'Enter' && setFilter('search', searchValue.trim())}
          />
          <Button type="button" aria-label="Buscar órdenes" onClick={() => setFilter('search', searchValue.trim())}>
            <Search className="size-4" />
          </Button>
        </div>
        <SelectField
          label="Estado"
          value={status ?? 'all'}
          onChange={(value) => setFilter('status', value)}
          options={[
            { id: 'all', label: 'Todos' },
            ...SUPPLIER_ORDER_STATUS_ENTRIES.map((e) => ({ id: e.key, label: e.label }))
          ]}
        />
        <SelectField
          label="Proveedor"
          value={supplierId ?? 'all'}
          onChange={(value) => setFilter('supplierId', value)}
          options={[
            { id: 'all', label: 'Todos' },
            ...(suppliersData?.suppliers ?? []).map((supplier) => ({ id: supplier.id, label: supplier.name }))
          ]}
        />
        <SelectField
          label="Tipo"
          value={type ?? 'all'}
          onChange={(value) => setFilter('type', value)}
          options={[
            { id: 'all', label: 'Todos' },
            { id: 'PURCHASE', label: 'Compra' },
            { id: 'COMPENSATION', label: 'Compensación' }
          ]}
        />
        <SelectField
          label="Moneda"
          value={currency ?? 'all'}
          onChange={(value) => setFilter('currency', value)}
          options={[
            { id: 'all', label: 'Todas' },
            { id: 'PEN', label: 'PEN' },
            { id: 'USD', label: 'USD' }
          ]}
        />
      </div>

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
        <>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proveedor</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Estado del envío</TableHead>
                  <TableHead>Estado de revisión</TableHead>
                  <TableHead>Productos</TableHead>
                  <TableHead className="text-right">Pago proveedor</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-xs">{order.supplier.name}</TableCell>
                    <TableCell className="text-xs">{formatDate(order.createdAt)}</TableCell>
                    <TableCell className="text-xs">
                      <BaseBadge
                        label={SUPPLIER_ORDER_TYPE_CONFIG[order.type].label}
                        className={cn('bg-transparent', SUPPLIER_ORDER_TYPE_CONFIG[order.type].className)}
                      />
                    </TableCell>
                    <TableCell>
                      <BaseBadge
                        label={SUPPLIER_ORDER_STATUS_CONFIG[order.status].label}
                        className={SUPPLIER_ORDER_STATUS_CONFIG[order.status].className}
                      />
                    </TableCell>
                    <TableCell>
                      {order.reviewStatus ? (
                        <BaseBadge
                          label={SUPPLIER_ORDER_REVIEW_STATUS_CONFIG[order.reviewStatus].label}
                          className={SUPPLIER_ORDER_REVIEW_STATUS_CONFIG[order.reviewStatus].className}
                        />
                      ) : (
                        'No recibido'
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      {order.products.reduce((total, product) => total + product.quantityOrdered, 0)}
                    </TableCell>
                    <TableCell className="font-medium text-right">
                      {order.supplierPaymentAmount === null
                        ? '—'
                        : formatSupplierOrderCurrency(order.supplierPaymentAmount, order.currency ?? 'PEN')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedOrder(order)}>
                        Ver detalle
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="px-4 pb-2 text-xs text-muted-foreground">{data.pagination.totalItems} orden(es)</div>
          </div>
          <CustomPagination
            totalPages={data.pagination.totalPages}
            currentPage={page}
            handlePageChange={(newPage) => setFilter('page', String(newPage))}
            nextPage={data.pagination.nextPage}
            prevPage={data.pagination.prevPage}
          />
        </>
      )}

      <SupplierOrderDetailsSheet
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      />
    </div>
  );
};
