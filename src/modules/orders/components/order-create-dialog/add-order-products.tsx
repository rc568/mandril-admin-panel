import { SearchBarDebounce } from '@/components/common/search-bar-debounce';
import { BaseBadge } from '@/components/common/base-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSearchProductVariants } from '@/hooks/query/product/useSeachProductVariants';
import { ProductVariantSearchResults } from '@/components/common/product-variant-search-results';
import { formatCurrency } from '@/lib/currency';
import type { SearchProductVariant } from '@/modules/products/interfaces/api/get-search-product-variants.interface';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import type { CreateOrderForm, OrderProductForm } from '../../interfaces/ui';

interface Props {
  products: (OrderProductForm & { id: string })[];
  addProduct: (orderProduct: OrderProductForm) => void;
  deleteProduct: (index: number) => void;
  control: Control<CreateOrderForm>;
  register: UseFormRegister<CreateOrderForm>;
}

export const AddOrderProducts = ({ products, control, addProduct, deleteProduct, register }: Props) => {
  const [search, setSearch] = useState<string>('');
  const [showProductList, setShowProductList] = useState(false);

  const onClick = (variant: SearchProductVariant) => {
    addProduct({
      ...variant,
      type: 'SALE',
      quantity: 1,
      currentStock: variant.availableQuantity,
      price: parseFloat(variant.price),
      purchasePrice: parseFloat(variant.purchasePrice)
    });
    setShowProductList(false);
  };

  const {
    data: variants,
    isLoading,
    isError
  } = useSearchProductVariants({
    filters: { search: search },
    enabled: search.trim().length !== 0
  });

  const onSearch = (query: string) => {
    const cleanQuery = query.trim();
    if (cleanQuery === '') {
      setSearch('');
      setShowProductList(false);
      return;
    }

    setSearch(cleanQuery);
    setShowProductList(true);
  };

  const productsWatch = useWatch({ control, name: 'products' }) ?? [];
  const totalSale = productsWatch.reduce((acc, curr) => curr.quantity * curr.price + acc, 0);
  const currentProductVariantIds = productsWatch.map((pv) => pv.variantId);

  return (
    <>
      <div className="relative">
        <SearchBarDebounce
          id="order-products"
          onSearch={onSearch}
          onBlur={() => setShowProductList(false)}
          onFocus={() => setShowProductList(search.trim().length > 0)}
          placeholder="Buscar productos..."
        />

        {showProductList && (
          <ProductVariantSearchResults
            variants={variants?.products ?? []}
            isLoading={isLoading}
            isError={isError}
            isDisabled={(variant) =>
              currentProductVariantIds.includes(variant.variantId) || variant.availableQuantity === 0
            }
            getActionLabel={(variant) =>
              currentProductVariantIds.includes(variant.variantId)
                ? 'Agregado'
                : variant.availableQuantity === 0
                  ? 'Sin stock'
                  : 'Agregar'
            }
            getStockText={(variant) => `${variant.code} · Stock: ${variant.availableQuantity}`}
            getPriceText={(variant) => formatCurrency(variant.price)}
            loadingMessage="Buscando..."
            errorMessage="Ocurrió un error al consultar los productos."
            emptyMessage="Sin resultados"
            onSelect={onClick}
          />
        )}
      </div>

      <div className="space-y-2">
        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
            Busca y selecciona productos para agregarlos a la venta.
          </div>
        ) : (
          <Table className="border">
            <TableHeader>
              <TableRow className="text-xs uppercase">
                <TableHead className="text-muted-foreground">Código</TableHead>
                <TableHead className="text-muted-foreground">Producto</TableHead>
                <TableHead className="text-muted-foreground">Cant.</TableHead>
                <TableHead className="text-muted-foreground">Precio</TableHead>
                <TableHead className="text-muted-foreground">Subtotal</TableHead>
                <TableHead className="text-muted-foreground">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product, index) => {
                const currentQuantitySelected = productsWatch.find((p) => p.variantId === product.variantId)?.quantity;

                return (
                  <TableRow key={product.id}>
                    <TableCell>{product.code}</TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start text-sm gap-y-2">
                        <span>{product.name}</span>
                        {product.variantAttributes?.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {product.variantAttributes.map((va) => (
                              <BaseBadge
                                key={va.valueId}
                                label={`${va.attribute}: ${va.value}`}
                                variant="variantAttribute"
                              />
                            ))}
                          </div>
                        )}
                        {(currentQuantitySelected ?? 1) > product.currentStock && (
                          <span className="text-destructive text-xs italic">
                            Stock disponible es de {product.currentStock} unidades
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input
                        {...register(`products.${index}.quantity`, { valueAsNumber: true })}
                        className="max-w-16 text-left"
                        type="number"
                        min={1}
                        max={product.currentStock}
                      />
                    </TableCell>
                    <TableCell>{formatCurrency(product.price)}</TableCell>
                    <TableCell>{formatCurrency((productsWatch?.[index]?.quantity ?? 1) * product.price)}</TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => deleteProduct(index)}
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="flex justify-end my-8 px-4">
        <span className="font-semibold">Total: {formatCurrency(totalSale)}</span>
      </div>
    </>
  );
};
