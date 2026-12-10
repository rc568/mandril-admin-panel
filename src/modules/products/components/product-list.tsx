import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package } from 'lucide-react';
import { type PropsWithChildren } from 'react';
import type { ProductMapped } from '../interfaces/ui';
import { ProductListItem } from './product-list-row';

interface Props extends PropsWithChildren {
  products: ProductMapped[];
}

export const ProductList = ({ products, children }: Props) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-col gap-2">
          <div className="flex gap-2 items-center">
            <Package className="w-5 h-5" />
            Catálogo de Productos
          </div>
          {children}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead>Estado Stock</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Costo de compra</TableHead>
              <TableHead className="text-right">Ganancia (%)</TableHead>
              <TableHead className="text-right">Precio Venta</TableHead>
              <TableHead>Visibilidad</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <ProductListItem product={product} key={product.id} />
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
