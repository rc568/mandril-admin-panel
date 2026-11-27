import { InputField, TextareaField } from '@/components/common/form';
import { FormErrorMessage } from '@/components/common/form-error-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import type { SearchProductVariant } from '@/modules/products/interfaces/api/get-search-product-variants.interface';
import type { SupplierOrder, SupplierOrderReceipt, SupplierOrderReceiptWithItems } from '../interfaces/api';
import {
  getSupplierOrderReceiptReviewSchema,
  type SupplierOrderReceiptReviewForm
} from '../validators/supplier-order-workflow.validators';

interface Props {
  order: SupplierOrder;
  receipt: SupplierOrderReceipt;
  receipts: SupplierOrderReceiptWithItems[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ReviewSupplierOrderReceiptDialog = ({ order, receipt, receipts, open, onOpenChange }: Props) => {
  const { reviewReceipt } = useSupplierOrderWorkflowMutation();
  const purchaseLines = useMemo(() => order.products.filter((line) => line.type === 'PURCHASE'), [order.products]);
  const hasExistingObservation = Boolean(order.observation || receipt.observation);
  const remainingByLine = useMemo(
    () =>
      Object.fromEntries(
        purchaseLines.map((line) => {
          const receivedBefore = receipts
            .filter((existing) => existing.id !== receipt.id)
            .flatMap((existing) => existing.items)
            .filter((item) => item.supplierOrderProductId === line.id)
            .reduce((total, item) => total + item.availableQuantity + item.defectiveQuantity, 0);
          return [line.id, Math.max(0, line.quantityOrdered - receivedBefore)];
        })
      ),
    [purchaseLines, receipts, receipt.id]
  );
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<SupplierOrderReceiptReviewForm>({
    resolver: standardSchemaResolver(getSupplierOrderReceiptReviewSchema(remainingByLine, hasExistingObservation)),
    defaultValues: {
      items: purchaseLines.map((line) => ({
        supplierOrderProductId: line.id,
        availableQuantity: 0,
        defectiveQuantity: 0,
        observation: ''
      })),
      observation: receipt.observation ?? ''
    }
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items', keyName: 'fieldKey' });
  const items = useWatch({ control, name: 'items' }) ?? [];
  const [variantSearch, setVariantSearch] = useState('');
  const [isAddingUnplanned, setIsAddingUnplanned] = useState(false);
  const {
    data: variantResults,
    isFetching: isSearchingVariants,
    isError: variantSearchError
  } = useSearchProductVariants({
    filters: { search: variantSearch },
    enabled: isAddingUnplanned && variantSearch.trim().length >= 2
  });

  useEffect(() => {
    if (!open) return;
    reset({
      items: purchaseLines.map((line) => ({
        supplierOrderProductId: line.id,
        availableQuantity: 0,
        defectiveQuantity: 0,
        observation: ''
      })),
      observation: receipt.observation ?? ''
    });
  }, [open, receipt.id, receipt.observation, purchaseLines, reset]);

  const addUnplannedVariant = (variant: SearchProductVariant) => {
    append({
      productVariantId: variant.variantId,
      displayName: variant.name,
      displayCode: variant.code,
      availableQuantity: 0,
      defectiveQuantity: 0,
      observation: ''
    });
    setVariantSearch('');
    setIsAddingUnplanned(false);
  };

  const onSubmit = handleSubmit(async (values) => {
    const body = {
      items: values.items
        .filter((item) => item.availableQuantity + item.defectiveQuantity > 0)
        .map((item) => ({
          ...(item.supplierOrderProductId
            ? { supplierOrderProductId: item.supplierOrderProductId }
            : { productVariantId: item.productVariantId, observation: item.observation.trim() || null }),
          availableQuantity: item.availableQuantity,
          defectiveQuantity: item.defectiveQuantity
        })),
      observation: values.observation.trim() || null
    };
    await reviewReceipt.mutateAsync(
      { orderId: order.id, receiptId: receipt.id, body },
      { onSuccess: () => onOpenChange(false) }
    );
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Revisar paquete #{receipt.sequenceNumber}</DialogTitle>
          <DialogDescription>
            Distribuye las unidades recibidas entre disponibles y defectuosas. Al guardar la revisión ya no se podrá
            editar.
          </DialogDescription>
        </DialogHeader>
        {purchaseLines.length === 0 ? (
          <p className="text-sm text-destructive">Esta orden no tiene líneas de compra revisables.</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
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
                return (
                  <div
                    key={field.fieldKey}
                    className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_8rem_8rem] sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-medium">{productName}</p>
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
                  <div className="flex gap-2">
                    <Input
                      value={variantSearch}
                      onChange={(event) => setVariantSearch(event.target.value)}
                      placeholder="Buscar variante por nombre o código"
                      aria-label="Buscar producto no previsto"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsAddingUnplanned(false);
                        setVariantSearch('');
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                  {variantSearch.trim().length >= 2 && (
                    <div className="max-h-56 overflow-y-auto rounded-md border">
                      {isSearchingVariants ? (
                        <p className="p-3 text-sm text-muted-foreground">Buscando variantes...</p>
                      ) : variantSearchError ? (
                        <p className="p-3 text-sm text-destructive">No se pudieron buscar variantes.</p>
                      ) : variantResults?.products.length ? (
                        variantResults.products.map((variant) => {
                          const alreadyAdded = items.some((item) => item.productVariantId === variant.variantId);
                          return (
                            <div
                              key={variant.variantId}
                              className="flex items-center justify-between gap-3 border-b p-3 last:border-0"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{variant.name}</p>
                                <p className="text-xs text-muted-foreground">{variant.code}</p>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={alreadyAdded}
                                onClick={() => addUnplannedVariant(variant)}
                              >
                                <Plus className="size-4" />
                                {alreadyAdded ? 'Agregado' : 'Agregar'}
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
              ) : (
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAddingUnplanned(true)}>
                  <Plus className="size-4" />
                  Agregar producto no previsto
                </Button>
              )}
            </div>
            {order.products.some((line) => line.type === 'COMPENSATION') && (
              <p className="text-xs text-muted-foreground">
                Las líneas de compensación requieren vincular una incidencia abierta. Esa selección estará disponible
                cuando se habiliten las rutas de incidencias.
              </p>
            )}
            {errors.items?.message && <FormErrorMessage text={errors.items.message} />}
            <TextareaField
              label="Observación de revisión (opcional)"
              {...register('observation')}
              error={errors.observation?.message}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={reviewReceipt.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={reviewReceipt.isPending || purchaseLines.length === 0}>
                {reviewReceipt.isPending ? 'Guardando revisión...' : 'Confirmar revisión'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
