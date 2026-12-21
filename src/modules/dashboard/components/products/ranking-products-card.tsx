import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/currency';
import type { RankingProduct, RankingProductsOrderBy, StatsPageSize, StatsPagination } from '../../interfaces/api';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { DashboardError } from '../common/dashboard-error';
import { DashboardTablePagination } from '../common/dashboard-table-pagination';
import { PeriodCardTitle } from '../common/period-card-title';

interface Props {
  products: RankingProduct[];
  period: string;
  isLoading: boolean;
  isError: boolean;
  orderBy: RankingProductsOrderBy;
  pageSize: StatsPageSize;
  pagination?: StatsPagination;
  onOrderByChange: (orderBy: RankingProductsOrderBy) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: StatsPageSize) => void;
}

const orderOptions: { value: RankingProductsOrderBy; label: string }[] = [
  { value: 'revenue_desc', label: 'Mayores ingresos' },
  { value: 'revenue_asc', label: 'Menores ingresos' },
  { value: 'quantity_desc', label: 'Más unidades' },
  { value: 'quantity_asc', label: 'Menos unidades' },
  { value: 'profit_desc', label: 'Mayor utilidad' },
  { value: 'profit_asc', label: 'Menor utilidad' }
];

export const RankingProductsCard = ({
  products,
  period,
  isLoading,
  isError,
  orderBy,
  pageSize,
  pagination,
  onOrderByChange,
  onPageChange,
  onPageSizeChange
}: Props) => (
  <Card>
    <CardHeader>
      <PeriodCardTitle title="Productos más vendidos" period={period} />
    </CardHeader>
    <CardContent>
      <div className="mb-4 flex justify-end">
        <Select value={orderBy} onValueChange={(value) => onOrderByChange(value as RankingProductsOrderBy)}>
          <SelectTrigger className="w-48" aria-label="Orden del ranking">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {orderOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {isError ? (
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
            {products.map((product) => (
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
                  {toDashboardNumber(product.totalQuantitySold).toLocaleString('es-PE')}
                </TableCell>
                <TableCell className="text-right">{formatCurrency(toDashboardNumber(product.totalRevenue))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {!isLoading && !isError && products.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">No hay ventas registradas en este período.</p>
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
