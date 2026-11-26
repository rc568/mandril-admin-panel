import { CheckboxField, InputField, SelectField, TextareaField } from '@/components/common/form';
import { Button } from '@/components/ui/button';
import { useSuppliers } from '@/hooks/query/supplier-order';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { supplierOrderFormSchema, type SupplierOrderFormValues } from '../validators/supplier-order.validators';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import type { SupplierOrder, SupplierOrderPayload } from '../interfaces/api';
import { SupplierOrderProductsField } from './supplier-order-products-field';
import { FormErrorMessage } from '@/components/common/form-error-message';
import { Link } from 'react-router';

interface Props {
  order?: SupplierOrder;
  isPending: boolean;
  onSubmit: (body: SupplierOrderPayload) => Promise<void>;
  onCancel: () => void;
}

export const SupplierOrderForm = ({ order, isPending, onSubmit, onCancel }: Props) => {
  const {
    data: suppliersData,
    isLoading: isLoadingSuppliers,
    isError: suppliersError
  } = useSuppliers({
    page: 1,
    limit: 96,
    isActive: 'true'
  });
  const form = useForm<SupplierOrderFormValues>({
    resolver: standardSchemaResolver(supplierOrderFormSchema),
    defaultValues: {
      supplierId: order?.supplierId ?? '',
      currency: order?.currency ?? 'PEN',
      includesIgv: order?.includesIgv ?? false,
      supplierPaymentAmount: Number(order?.supplierPaymentAmount ?? 0),
      projectedExchangeRate: order?.projectedExchangeRate ? Number(order.projectedExchangeRate) : null,
      trackingNumber: order?.trackingNumber ?? '',
      importPolicy: order?.importPolicy ?? '',
      observation: order?.observation ?? '',
      products:
        order?.products.map((line) => ({
          lineId: line.id,
          productVariantId: line.productVariantId,
          type: 'PURCHASE' as const,
          quantityOrdered: line.quantityOrdered,
          unitPrice: Number(line.unitPrice ?? 0),
          name: line.productVariant.productParent.name,
          code: line.productVariant.code,
          variantAttributes: []
        })) ?? []
    }
  });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors }
  } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'products', keyName: 'fieldKey' });
  const supplierId = useWatch({ control, name: 'supplierId' });
  const currency = useWatch({ control, name: 'currency' });
  const includesIgv = useWatch({ control, name: 'includesIgv' });
  const supplierOptions = (suppliersData?.suppliers ?? []).map((supplier) => ({
    id: supplier.id,
    label: supplier.name
  }));
  if (order?.supplier && !supplierOptions.some((supplier) => supplier.id === order.supplierId)) {
    supplierOptions.push({ id: order.supplierId, label: `${order.supplier.name} (inactivo)` });
  }
  const formSubmit = handleSubmit(async (values) => {
    await onSubmit({
      supplierId: values.supplierId,
      currency: values.currency,
      includesIgv: values.includesIgv,
      supplierPaymentAmount: values.supplierPaymentAmount,
      projectedExchangeRate: values.projectedExchangeRate,
      trackingNumber: values.trackingNumber.trim() || null,
      importPolicy: values.importPolicy.trim() || null,
      observation: values.observation.trim() || null,
      type: 'PURCHASE',
      products: values.products.map(({ lineId, name: _name, code: _code, variantAttributes: _attrs, ...product }) => ({
        ...(lineId ? { id: lineId } : {}),
        ...product
      }))
    });
  });

  return (
    <form onSubmit={formSubmit} className="my-6 space-y-6">
      <section className="space-y-4 rounded-lg border p-4">
        <div>
          <h2 className="font-semibold">Datos de la orden</h2>
          <p className="text-sm text-muted-foreground">
            Define moneda, pago al proveedor y referencia. Los gastos se registran antes de recibir el primer paquete.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Proveedor"
            value={supplierId}
            onChange={(value) => form.setValue('supplierId', value, { shouldDirty: true, shouldValidate: true })}
            error={errors.supplierId?.message}
            options={supplierOptions}
          />
          {isLoadingSuppliers && <p className="text-xs text-muted-foreground">Cargando proveedores...</p>}
          {suppliersError && <p className="text-xs text-destructive">No se pudieron cargar proveedores activos.</p>}
          {!isLoadingSuppliers && !suppliersError && supplierOptions.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No hay proveedores activos.{' '}
              <Link to="/proveedores" className="underline">
                Crear proveedor
              </Link>
            </p>
          )}
          <SelectField
            label="Moneda"
            value={currency}
            onChange={(value) => form.setValue('currency', value as 'PEN' | 'USD', { shouldDirty: true })}
            options={[
              { id: 'PEN', label: 'Soles (PEN)' },
              { id: 'USD', label: 'Dólares (USD)' }
            ]}
          />
          <InputField
            label={`Pago al proveedor (${currency})`}
            type="number"
            min={0}
            step="0.000001"
            {...register('supplierPaymentAmount', { valueAsNumber: true })}
            error={errors.supplierPaymentAmount?.message}
          />
          {currency === 'USD' && (
            <InputField
              label="Tipo de cambio proyectado (PEN por USD)"
              type="number"
              min="0.000001"
              step="0.000001"
              {...register('projectedExchangeRate', { setValueAs: (value) => (value === '' ? null : Number(value)) })}
              error={errors.projectedExchangeRate?.message}
            />
          )}
          <InputField label="Número de seguimiento (opcional)" maxLength={255} {...register('trackingNumber')} />
          <InputField label="Política de importación (opcional)" maxLength={255} {...register('importPolicy')} />
        </div>
        {currency === 'USD' && (
          <p className="text-xs text-muted-foreground">
            El tipo de cambio se puede ajustar hasta que se registren costos en inventario. Para calcular el costo final
            de una orden en USD será necesario indicar este valor.
          </p>
        )}
        <CheckboxField
          label="Los montos incluyen IGV"
          checked={includesIgv}
          onCheckedChange={(value) => form.setValue('includesIgv', value === true, { shouldDirty: true })}
        />
        <TextareaField label="Observaciones (opcional)" {...register('observation')} />
      </section>

      <SupplierOrderProductsField
        control={control}
        register={register}
        errors={errors}
        fields={fields}
        append={append}
        remove={remove}
        currency={currency}
      />

      {errors.root?.message && <FormErrorMessage text={errors.root.message} />}
      <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
        <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending || !suppliersData?.suppliers.length}>
          {isPending ? 'Guardando...' : order ? 'Guardar cambios' : 'Crear orden de compra'}
        </Button>
      </div>
    </form>
  );
};
