import { BaseBadge } from '@/components/common/base-badge';
import { CustomPagination } from '@/components/common/custom-pagination';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import {
  SUPPLIER_ORDER_REVIEW_STATUS_CONFIG,
  SUPPLIER_ORDER_STATUS_CONFIG,
  SUPPLIER_ORDER_TYPE_CONFIG
} from '../../constants/supplier-order.constants';
import type { GetSupplierOrdersResponse, SupplierOrder, SupplierOrderQueryParams } from '../../interfaces/api';
import { formatSupplierOrderCurrency } from '../../utils/format-supplier-order-currency';

interface Props {
  data: GetSupplierOrdersResponse;
  page: number;
  setFilter: (key: keyof SupplierOrderQueryParams, value: string) => void;
  onSelectOrder: (order: SupplierOrder) => void;
}

export const SupplierOrderListSection = ({ data, page, setFilter, onSelectOrder }: Props) => (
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
            <TableHead className="text-right">Productos</TableHead>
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
              <TableCell className="font-medium text-right">
                {order.products.reduce((total, product) => total + product.quantityOrdered, 0)}
              </TableCell>
              <TableCell className="font-medium text-right">
                {order.supplierPaymentAmount === null
                  ? '—'
                  : formatSupplierOrderCurrency(order.supplierPaymentAmount, order.currency ?? 'PEN')}
              </TableCell>
              <TableCell className="text-right">
                <Button type="button" size="sm" variant="ghost" onClick={() => onSelectOrder(order)}>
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
);
