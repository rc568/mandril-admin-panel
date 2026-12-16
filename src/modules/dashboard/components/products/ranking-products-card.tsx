import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/currency';
import type { RankingProduct } from '../../interfaces/dashboard-stats.interface';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { DashboardError } from '../common/dashboard-error';
import { PeriodCardTitle } from '../common/period-card-title';

interface Props {
  products: RankingProduct[];
  period: string;
  isLoading: boolean;
  isError: boolean;
}

export const RankingProductsCard = ({ products, period, isLoading, isError }: Props) => (
  <Card>
    <CardHeader>
      <PeriodCardTitle title="Productos más vendidos" period={period} />
    </CardHeader>
    <CardContent>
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
    </CardContent>
  </Card>
);
