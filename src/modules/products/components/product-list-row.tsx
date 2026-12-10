import { BaseBadge } from '@/components/common/base-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import { formatCurrency, formatPercentage } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { Edit, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import type { ProductMapped } from '../interfaces/ui';

interface Props {
  product: ProductMapped;
}

type StockStatus = 'Sin Stock' | 'Bajo Stock' | 'En Stock';

const getStatusBadge = (isActive: boolean) => {
  if (!isActive) {
    return <Badge className="border border-destructive text-destructive bg-transparent">No activo</Badge>;
  }
  return <Badge className="border border-success text-success bg-transparent">Activo</Badge>;
};

const getStockStatusBadge = (stockStatus: StockStatus) => {
  switch (stockStatus) {
    case 'Sin Stock':
      return <Badge variant="destructive">Sin Stock</Badge>;
    case 'Bajo Stock':
      return <Badge className="bg-amber-100 text-amber-800">Bajo Stock</Badge>;
    case 'En Stock':
      return <Badge className="bg-green-100 text-green-800">En Stock</Badge>;
    default:
      return <Badge variant="destructive">Sin Stock</Badge>;
  }
};

export const ProductListItem = ({ product }: Props) => {
  if (product.productVariant.length === 1) {
    return product.productVariant.map((variant) => (
      <TableRow className="bg-muted/20" key={variant.id}>
        <TableCell>{variant.code}</TableCell>
        <TableCell className="font-medium">
          <Link to={`editar/${product.slug}`}>{product.name}</Link>
        </TableCell>
        <TableCell>{getStockStatusBadge(variant.stockStatus)}</TableCell>
        <TableCell className="text-right">{variant.availableQuantity}</TableCell>
        <TableCell className="text-right">{formatCurrency(variant.purchasePrice)}</TableCell>
        <TableCell className="text-right">{formatPercentage(variant.profitPercentage)}</TableCell>
        <TableCell className="font-medium text-right">{formatCurrency(variant.price)}</TableCell>
        <TableCell>{getStatusBadge(variant.isActive)}</TableCell>
        <TableCell className="flex gap-2 justify-end items-center">
          <Link
            to={`editar/${product.slug}`}
            className="inline-flex items-center justify-center border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5"
          >
            <Edit className="w-4 h-4" />
          </Link>
          <Button variant="outline" size="sm">
            <Trash2 className="w-4 h-4" />
          </Button>
        </TableCell>
      </TableRow>
    ));
  }

  return (
    <>
      <TableRow className="bg-muted/20 border-0">
        <TableCell className="pb-0"></TableCell>
        <TableCell colSpan={8} className="font-medium pb-0">
          <Link to={`editar/${product.slug}`}>{product.name}</Link>
        </TableCell>
      </TableRow>
      {product.productVariant.map((variant, index) => (
        <TableRow
          className={cn('bg-muted/20', index === product.productVariant.length - 1 ? '' : 'border-b-0')}
          key={variant.id}
        >
          <TableCell>{variant.code}</TableCell>
          <TableCell>
            <div className="flex flex-col gap-2">
              {variant.variantAttributes.map((attr) => (
                <div key={attr.attribute}>
                  <BaseBadge label={attr.attribute} variant="variantAttribute" />
                  <span> : {attr.value}</span>
                </div>
              ))}
            </div>
          </TableCell>
          <TableCell>{getStockStatusBadge(variant.stockStatus)}</TableCell>
          <TableCell className="text-right">{variant.availableQuantity}</TableCell>
          <TableCell className="text-right">{formatCurrency(variant.purchasePrice)}</TableCell>
          <TableCell className="text-right">{formatPercentage(variant.profitPercentage)}</TableCell>
          <TableCell className="font-medium text-right">{formatCurrency(variant.price)}</TableCell>
          <TableCell>{getStatusBadge(variant.isActive)}</TableCell>
          <TableCell>
            <div className="flex gap-2 justify-end items-center">
              <Link
                to={`editar/${product.slug}`}
                className="inline-flex items-center justify-center border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5"
              >
                <Edit className="w-4 h-4" />
              </Link>
              <Button variant="outline" size="sm">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};
