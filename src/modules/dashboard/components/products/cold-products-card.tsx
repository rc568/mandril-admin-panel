import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ColdProduct, ColdProductsOrderBy, StatsPageSize, StatsPagination } from '../../interfaces/api';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { DashboardError } from '../common/dashboard-error';
import { DashboardTablePagination } from '../common/dashboard-table-pagination';

interface Props {
  coldProducts: ColdProduct[];
  isLoading: boolean;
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
  isLoading,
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto / variante</TableHead>
                <TableHead className="text-right">Stock disponible</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coldProducts.map((coldProduct) => (
                <TableRow key={coldProduct.code}>
                  <TableCell>
                    <p className="font-medium">{coldProduct.productName}</p>
                    <p className="text-xs text-muted-foreground">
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
        {!isLoading && !isError && coldProducts.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No hay variantes para mostrar.</p>
        )}
        <DashboardTablePagination
          pagination={pagination}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </CardContent>
    </Card>
  );
};
