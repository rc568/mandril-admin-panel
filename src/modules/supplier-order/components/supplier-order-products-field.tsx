import { FormErrorMessage } from '@/components/common/form-error-message';
import { BaseBadge } from '@/components/common/base-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSearchProductVariants } from '@/hooks/query/product/useSeachProductVariants';
import { cn } from '@/lib/utils';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFieldArrayReturn
} from 'react-hook-form';
import type { SupplierOrderFormValues } from '../validators/supplier-order.validators';
import type { SupplierOrderCurrency } from '../interfaces/api';
import { formatSupplierOrderCurrency } from '../utils/format-supplier-order-currency';

interface Props {
  control: Control<SupplierOrderFormValues>;
  register: UseFormRegister<SupplierOrderFormValues>;
  errors: FieldErrors<SupplierOrderFormValues>;
  fields: UseFieldArrayReturn<SupplierOrderFormValues, 'products', 'fieldKey'>['fields'];
  append: (product: SupplierOrderFormValues['products'][number]) => void;
  remove: (index: number) => void;
  currency: SupplierOrderCurrency;
}

export const SupplierOrderProductsField = ({ control, register, errors, fields, append, remove, currency }: Props) => {
  const [search, setSearch] = useState('');
  const { data, isFetching, isError } = useSearchProductVariants({
    filters: { search },
    enabled: search.trim().length >= 2
  });
  const products = useWatch({ control, name: 'products' }) ?? [];
  const selectedIds = products.map((product) => product.productVariantId);

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <div>
        <h2 className="font-semibold">Productos</h2>
        <p className="text-sm text-muted-foreground">
          Busca variantes y registra cantidad y precio unitario de compra.
        </p>
      </div>
      <div className="relative space-y-2">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nombre o código (mínimo 2 caracteres)"
          aria-label="Buscar producto o variante"
        />
        {search.trim().length >= 2 && (
          <div className="absolute left-0 right-0 top-full z-30 max-h-72 overflow-y-auto rounded-md border bg-popover shadow-lg">
            {isFetching ? (
              <p className="p-3 text-sm text-muted-foreground">Buscando variantes...</p>
            ) : isError ? (
              <p className="p-3 text-sm text-destructive">No se pudieron buscar variantes.</p>
            ) : data?.products.length ? (
              data.products.map((variant) => {
                const selected = selectedIds.includes(variant.variantId);
                return (
                  <div
                    key={variant.variantId}
                    className="flex items-center justify-between gap-3 border-b p-3 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{variant.name}</p>
                      <div className="flex flex-wrap gap-1 py-1">
                        {variant.variantAttributes.map((item) => (
                          <BaseBadge
                            key={`${item.attributeId}-${item.valueId}`}
                            label={`${item.attribute}: ${item.value}`}
                            variant="variantAttribute"
                          />
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {variant.code} · Stock actual: {variant.availableQuantity}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={selected}
                      onClick={() => {
                        append({
                          productVariantId: variant.variantId,
                          type: 'PURCHASE',
                          quantityOrdered: 1,
                          unitPrice: Number(variant.purchasePrice),
                          name: variant.name,
                          code: variant.code,
                          variantAttributes: variant.variantAttributes
                        });
                        setSearch('');
                      }}
                    >
                      <Plus className="size-4" />
                      {selected ? 'Agregado' : 'Agregar'}
                    </Button>
                  </div>
                );
              })
            ) : (
              <p className="p-3 text-sm text-muted-foreground">No se encontraron variantes.</p>
            )}
          </div>
        )}
      </div>
      {errors.products?.message && <FormErrorMessage text={errors.products.message} />}
      {fields.length === 0 ? (
        <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          Todavía no agregaste productos.
        </div>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => {
            const line = products[index] ?? field;
            const quantityError = errors.products?.[index]?.quantityOrdered?.message;
            const priceError = errors.products?.[index]?.unitPrice?.message;
            return (
              <article
                key={field.fieldKey}
                className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_7rem_9rem_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{line.name}</p>
                  <p className="text-xs text-muted-foreground">{line.code}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {line.variantAttributes.map((item) => (
                      <BaseBadge
                        key={`${item.attributeId}-${item.valueId}`}
                        label={`${item.attribute}: ${item.value}`}
                        variant="variantAttribute"
                      />
                    ))}
                  </div>
                  {line.unitPrice >= 0 && line.quantityOrdered > 0 && (
                    <p className="pt-1 text-xs text-muted-foreground">
                      Subtotal: {formatSupplierOrderCurrency(line.unitPrice * line.quantityOrdered, currency)}
                    </p>
                  )}
                </div>
                <label className="space-y-1 text-xs text-muted-foreground">
                  Cantidad
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    {...register(`products.${index}.quantityOrdered`, { valueAsNumber: true })}
                  />
                  {quantityError && <FormErrorMessage text={quantityError} />}
                </label>
                <label className="space-y-1 text-xs text-muted-foreground">
                  Precio unitario
                  <Input
                    type="number"
                    min={0}
                    step="0.000001"
                    {...register(`products.${index}.unitPrice`, { valueAsNumber: true })}
                  />
                  {priceError && <FormErrorMessage text={priceError} />}
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn('justify-self-end text-destructive')}
                  aria-label={`Quitar ${line.name}`}
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
