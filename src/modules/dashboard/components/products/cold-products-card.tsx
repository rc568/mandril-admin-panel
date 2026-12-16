import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ColdProduct } from '../../interfaces/dashboard-stats.interface';
import { toDashboardNumber } from '../../utils/dashboard.utils';
import { DashboardError } from '../common/dashboard-error';

interface Props {
  products: ColdProduct[];
  isLoading: boolean;
  isError: boolean;
}

export const ColdProductsCard = ({ products, isLoading, isError }: Props) => (
  <Card>
    <CardHeader>
      <CardTitle>Variantes sin ventas registradas</CardTitle>
    </CardHeader>
    <CardContent>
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
            {products.map((product) => (
              <TableRow key={product.code}>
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
                  {toDashboardNumber(product.currentStock).toLocaleString('es-PE')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {!isLoading && !isError && products.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">No hay variantes para mostrar.</p>
      )}
    </CardContent>
  </Card>
);
