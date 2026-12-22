import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ColdProduct, ColdProductsOrderBy, StatsPageSize, StatsPagination } from '../../interfaces/api';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { DashboardError } from '../common/dashboard-error';
import { DashboardTablePagination } from '../common/dashboard-table-pagination';

interface Props {
  coldProducts: ColdProduct[];
  isPending: boolean;
  isError: boolean;
  orderBy: ColdProductsOrderBy;
  pageSize: StatsPageSize;
  pagination?: StatsPagination;
  date?: string;
  onOrderByChange: (orderBy: ColdProductsOrderBy) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: StatsPageSize) => void;
}

export const ColdProductsCard = ({
  coldProducts,
  isPending,
  isError,
  orderBy,
  pageSize,
  pagination,
  onOrderByChange,
  onPageChange,
  onPageSizeChange
}: Props) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Variantes sin ventas registradas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex justify-end">
          <Select value={orderBy} onValueChange={onOrderByChange}>
            <SelectTrigger className="w-48" aria-label="Orden de variantes">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name_asc">Nombre A-Z</SelectItem>
              <SelectItem value="name_desc">Nombre Z-A</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {isError ? (
          <DashboardError message="No se pudo cargar la lista de variantes." />
        ) : (
          <Table className="table-fixed">
            <colgroup>
              <col className="w-[72%]" />
              <col className="w-[28%]" />
            </colgroup>
            <TableHeader>
              <TableRow>
                <TableHead>Producto / variante</TableHead>
                <TableHead className="text-right">Stock disponible</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isPending && coldProducts.length === 0
                ? Array.from({ length: pageSize }, (_, index) => (
                    <TableRow key={`cold-products-placeholder-${index}`}>
                      <TableCell>
                        <Skeleton className="mb-2 h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/3" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="ml-auto h-4 w-12" />
                      </TableCell>
                    </TableRow>
                  ))
                : coldProducts.map((coldProduct) => (
                    <TableRow key={coldProduct.code}>
                      <TableCell>
                        <p className="truncate font-medium" title={coldProduct.productName}>
                          {coldProduct.productName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {coldProduct.code}
                          {coldProduct.variantAttributes?.length
                            ? ` · ${coldProduct.variantAttributes.map((attribute) => attribute.value).join(' / ')}`
                            : ''}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        {toDashboardNumber(coldProduct.currentStock).toLocaleString('es-PE')}
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        )}
        {!isPending && !isError && coldProducts.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No hay variantes para mostrar.</p>
        )}
        <DashboardTablePagination
          pagination={pagination}
          pageSize={pageSize}
          isPending={isPending}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </CardContent>
    </Card>
  );
};
