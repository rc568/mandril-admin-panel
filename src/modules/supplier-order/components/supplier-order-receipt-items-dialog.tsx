import { BaseBadge } from '@/components/common/base-badge';
import { InputField, TextareaField } from '@/components/common/form';
import { FormErrorMessage } from '@/components/common/form-error-message';
import { SearchBarDebounce } from '@/components/common/search-bar-debounce';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useSearchProductVariants } from '@/hooks/query/product/useSeachProductVariants';
import { useSupplierOrderWorkflowMutation } from '@/hooks/query/supplier-order';
import type { SearchProductVariant } from '@/modules/products/interfaces/api/get-search-product-variants.interface';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import type { SupplierOrder, SupplierOrderReceiptWithItems } from '../interfaces/api';
import {
  getSupplierOrderReceiptItemsSchema,
  type SupplierOrderReceiptItemsForm
} from '../validators/supplier-order-workflow.validators';

interface Props {
  order: SupplierOrder;
  receipts: SupplierOrderReceiptWithItems[];
  receipt?: SupplierOrderReceiptWithItems;
  mode: 'create' | 'edit';
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const toLocalDateTime = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export const SupplierOrderReceiptItemsDialog = ({ order, receipts, receipt, mode, open, onOpenChange }: Props) => {
  const { createReceipt, updateReceipt } = useSupplierOrderWorkflowMutation();
  const isPending = createReceipt.isPending || updateReceipt.isPending;
  const purchaseLines = useMemo(() => order.products.filter((line) => line.type === 'PURCHASE'), [order.products]);
  const hasExistingObservation = Boolean(order.observation || receipt?.observation);
  const remainingByLine = useMemo(
    () =>
      Object.fromEntries(
        purchaseLines.map((line) => {
          const receivedBefore = receipts
            .filter((existing) => existing.id !== receipt?.id)
            .flatMap((existing) => existing.items)
            .filter((item) => item.supplierOrderProductId === line.id)
            .reduce((total, item) => total + item.availableQuantity + item.defectiveQuantity, 0);
          return [line.id, Math.max(0, line.quantityOrdered - receivedBefore)];
        })
      ),
    [purchaseLines, receipts, receipt?.id]
  );
  const initialItems = useMemo(() => {
    const expected = purchaseLines.map((line) => {
      const savedItems = receipt?.items.filter((item) => item.supplierOrderProductId === line.id) ?? [];
      return {
        supplierOrderProductId: line.id,
        availableQuantity: savedItems.reduce((total, item) => total + item.availableQuantity, 0),
        defectiveQuantity: savedItems.reduce((total, item) => total + item.defectiveQuantity, 0),
        observation: ''
      };
    });
    const unplanned =
      receipt?.items
        .filter((item) => !item.supplierOrderProductId && !item.sourceIssueId)
        .map((item) => ({
          productVariantId: item.productVariantId,
          displayName: item.productVariant.productParent.name,
          displayCode: item.productVariant.code,
          displayVariantAttributes: item.productVariant.variantAttributes,
          availableQuantity: item.availableQuantity,
          defectiveQuantity: item.defectiveQuantity,
          observation: item.observation ?? ''
        })) ?? [];
    return [...expected, ...unplanned];
  }, [purchaseLines, receipt?.items]);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<SupplierOrderReceiptItemsForm>({
    resolver: standardSchemaResolver(getSupplierOrderReceiptItemsSchema(remainingByLine, hasExistingObservation)),
    defaultValues: {
      receivedAt: toLocalDateTime(receipt?.receivedAt),
      items: initialItems,
      observation: receipt?.observation ?? ''
    }
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items', keyName: 'fieldKey' });
  const items = useWatch({ control, name: 'items' }) ?? [];
  const [variantSearch, setVariantSearch] = useState('');
  const [isAddingUnplanned, setIsAddingUnplanned] = useState(false);
  const [showVariantResults, setShowVariantResults] = useState(false);
  const [variantSearchInputKey, setVariantSearchInputKey] = useState(0);
  const {
    data: variantResults,
    isFetching: isSearchingVariants,
    isError: variantSearchError
  } = useSearchProductVariants({
    filters: { search: variantSearch },
    enabled: isAddingUnplanned && variantSearch.trim().length >= 2
  });
  const hasReceivedUnits = items.some((item) => item.availableQuantity + item.defectiveQuantity > 0);

  useEffect(() => {
    if (!open) return;
    reset({
      receivedAt: toLocalDateTime(receipt?.receivedAt),
      items: initialItems,
      observation: receipt?.observation ?? ''
    });
  }, [open, receipt?.id, initialItems, receipt?.receivedAt, receipt?.observation, reset]);

  const addUnplannedVariant = (variant: SearchProductVariant) => {
    append({
      productVariantId: variant.variantId,
      displayName: variant.name,
      displayCode: variant.code,
      displayVariantAttributes: variant.variantAttributes,
      availableQuantity: 0,
      defectiveQuantity: 0,
      observation: ''
    });
    setVariantSearch('');
    setShowVariantResults(false);
    setVariantSearchInputKey((key) => key + 1);
    setIsAddingUnplanned(false);
  };

  const onVariantSearch = (query: string) => {
    const cleanQuery = query.trim();
    setVariantSearch(cleanQuery);
    setShowVariantResults(cleanQuery.length >= 2);
  };

  const onSubmit = handleSubmit(async (values) => {
    const body = {
      ...(values.receivedAt ? { receivedAt: new Date(values.receivedAt).toISOString() } : {}),
      observation: values.observation.trim() || null,
      items: values.items
        .filter((item) => item.availableQuantity + item.defectiveQuantity > 0)
        .map((item) => ({
          ...(item.supplierOrderProductId
            ? { supplierOrderProductId: item.supplierOrderProductId }
            : { productVariantId: item.productVariantId, observation: item.observation.trim() || null }),
          availableQuantity: item.availableQuantity,
          defectiveQuantity: item.defectiveQuantity
        }))
    };
    if (mode === 'create') {
      await createReceipt.mutateAsync({ orderId: order.id, body }, { onSuccess: () => onOpenChange(false) });
      return;
    }
    if (receipt) {
      await updateReceipt.mutateAsync(
        { orderId: order.id, receiptId: receipt.id, body },
        { onSuccess: () => onOpenChange(false) }
      );
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create'
              ? 'Registrar paquete recibido'
              : `Editar contenido del paquete #${receipt?.sequenceNumber}`}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Indica los productos y cantidades de este paquete. Después podrás completar la revisión; el inventario no cambia hasta registrarlo.'
              : 'Actualiza la fecha, observación o cantidades mientras la revisión siga pendiente.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <InputField
            label="Fecha y hora de llegada (opcional)"
            type="datetime-local"
            {...register('receivedAt')}
            error={errors.receivedAt?.message}
          />
          <div className="space-y-3">
            {fields.map((field, index) => {
              const item = items[index];
              const line = item?.supplierOrderProductId
                ? purchaseLines.find((purchaseLine) => purchaseLine.id === item.supplierOrderProductId)
                : undefined;
              const remaining = line ? (remainingByLine[line.id] ?? 0) : undefined;
              const productName =
                line?.productVariant.productParent.name ?? item?.displayName ?? 'Producto no previsto';
              const productCode = line?.productVariant.code ?? item?.displayCode;
              const variantAttributes = line?.productVariant.variantAttributes ?? item?.displayVariantAttributes ?? [];
              return (
                <div
                  key={field.fieldKey}
                  className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_8rem_8rem] sm:items-center"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{productName}</p>
                    {variantAttributes.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {variantAttributes.map((attribute) => (
                          <BaseBadge
                            key={`${attribute.attributeId}-${attribute.valueId}`}
                            label={`${attribute.attribute}: ${attribute.value}`}
                            variant="variantAttribute"
                          />
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {productCode ? `${productCode} · ` : ''}
                      {line ? `Pendientes según revisiones: ${remaining}` : 'Producto no previsto'}
                    </p>
                  </div>
                  <InputField
                    label="Disponibles"
                    type="number"
                    min={0}
                    max={remaining}
                    step={1}
                    {...register(`items.${index}.availableQuantity`, { valueAsNumber: true })}
                    error={errors.items?.[index]?.availableQuantity?.message}
                  />
                  <InputField
                    label="Defectuosas"
                    type="number"
                    min={0}
                    max={remaining}
                    step={1}
                    {...register(`items.${index}.defectiveQuantity`, { valueAsNumber: true })}
                    error={errors.items?.[index]?.defectiveQuantity?.message}
                  />
                  {!line && (
                    <div className="space-y-2 sm:col-span-3">
                      <TextareaField
                        label="Motivo del producto no previsto"
                        {...register(`items.${index}.observation`)}
                        error={errors.items?.[index]?.observation?.message}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="size-4" />
                        Quitar producto
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="space-y-2">
            {isAddingUnplanned ? (
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <div className="relative min-w-0 flex-1">
                    <SearchBarDebounce
                      id="supplier-order-unplanned-variant-search"
                      key={variantSearchInputKey}
                      onSearch={onVariantSearch}
                      onBlur={() => setShowVariantResults(false)}
                      onFocus={() => setShowVariantResults(variantSearch.trim().length >= 2)}
                      placeholder="Buscar variante por nombre o código"
                    />
                    {showVariantResults && variantSearch.trim().length >= 2 && (
                      <div className="absolute left-0 right-0 top-full z-50 max-h-56 overflow-y-auto rounded-md border bg-background shadow-lg">
                        {isSearchingVariants ? (
                          <p className="p-3 text-sm text-muted-foreground">Buscando variantes...</p>
                        ) : variantSearchError ? (
                          <p className="p-3 text-sm text-destructive">No se pudieron buscar variantes.</p>
                        ) : variantResults?.products.length ? (
                          variantResults.products.map((variant) => {
                            const alreadyAdded = items.some((item) => item.productVariantId === variant.variantId);
                            const alreadyOrdered = order.products.some(
                              (line) => line.productVariantId === variant.variantId
                            );
                            return (
                              <div
                                key={variant.variantId}
                                className="flex items-center justify-between gap-3 border-b p-3 last:border-0"
                              >
                                <div className="min-w-0 space-y-1">
                                  <p className="truncate text-sm font-medium">{variant.name}</p>
                                  <div className="flex flex-wrap gap-1">
                                    {variant.variantAttributes.map((attribute) => (
                                      <BaseBadge
                                        key={`${attribute.attributeId}-${attribute.valueId}`}
                                        label={`${attribute.attribute}: ${attribute.value}`}
                                        variant="variantAttribute"
                                      />
                                    ))}
                                  </div>
                                  <p className="text-xs text-muted-foreground">{variant.code}</p>
                                </div>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={alreadyAdded || alreadyOrdered}
                                  onMouseDown={(event) => event.preventDefault()}
                                  onClick={() => addUnplannedVariant(variant)}
                                >
                                  <Plus className="size-4" />
                                  {alreadyAdded ? 'Agregado' : alreadyOrdered ? 'Ya está en la orden' : 'Agregar'}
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
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddingUnplanned(false);
                      setVariantSearch('');
                      setShowVariantResults(false);
                      setVariantSearchInputKey((key) => key + 1);
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Las variantes que ya pertenecen a la orden deben registrarse en su línea; no las agregues como
                  producto no previsto para exceder la cantidad solicitada.
                </p>
              </div>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAddingUnplanned(true)}>
                <Plus className="size-4" />
                Agregar producto no previsto
              </Button>
            )}
          </div>
          {order.products.some((line) => line.type === 'COMPENSATION') && (
            <p className="text-xs text-muted-foreground">
              Las líneas de compensación requieren vincular una incidencia abierta; este editor no las modifica.
            </p>
          )}
          {errors.items?.message && <FormErrorMessage text={errors.items.message} />}
          {!hasReceivedUnits && (
            <p className="text-sm text-muted-foreground">Indica al menos una unidad para guardar este paquete.</p>
          )}
          <TextareaField
            label="Observación del paquete (opcional)"
            {...register('observation')}
            error={errors.observation?.message}
          />
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || !hasReceivedUnits}>
              {isPending ? 'Guardando...' : mode === 'create' ? 'Registrar paquete' : 'Guardar contenido'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
