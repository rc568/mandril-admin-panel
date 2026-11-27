import { CheckboxField, InputField, SelectField, TextareaField } from '@/components/common/form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useSupplierOrderWorkflowMutation } from '@/hooks/query/supplier-order';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useController, useForm } from 'react-hook-form';
import type { SupplierOrder, SupplierOrderExpense } from '../interfaces/api';
import {
  supplierOrderExpenseFormSchema,
  type SupplierOrderExpenseForm
} from '../validators/supplier-order-expense.validators';

const EXPENSE_TYPE_OPTIONS = [
  { id: 'INTERNATIONAL_SHIPPING', label: 'Envío internacional' },
  { id: 'CUSTOMS_TAXES', label: 'Impuestos aduaneros' },
  { id: 'LOCAL_FREIGHT', label: 'Flete local' },
  { id: 'OTHER', label: 'Otro gasto' }
];

interface Props {
  order: SupplierOrder;
  expense?: SupplierOrderExpense;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SupplierOrderExpenseDialog = ({ order, expense, open, onOpenChange }: Props) => {
  const { createExpense, updateExpense } = useSupplierOrderWorkflowMutation();
  const isPending = createExpense.isPending || updateExpense.isPending;
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm<SupplierOrderExpenseForm>({
    resolver: standardSchemaResolver(supplierOrderExpenseFormSchema),
    defaultValues: {
      type: expense?.type ?? 'INTERNATIONAL_SHIPPING',
      description: expense?.description ?? '',
      amountUsd: expense?.amountUsd === null || expense?.amountUsd === undefined ? null : Number(expense.amountUsd),
      amountPen: expense?.amountPen === null || expense?.amountPen === undefined ? null : Number(expense.amountPen),
      includedInSupplierPayment: expense?.includedInSupplierPayment ?? false
    }
  });
  const { field: typeField } = useController({ control, name: 'type' });
  const { field: includedField } = useController({ control, name: 'includedInSupplierPayment' });

  const onSubmit = handleSubmit(async (values) => {
    if (order.currency === 'PEN' && values.amountPen === null) {
      setError('amountPen', { type: 'manual', message: 'Ingresa el importe en PEN para esta orden.' });
      return;
    }
    if (order.currency === 'USD' && values.amountUsd === null) {
      setError('amountUsd', { type: 'manual', message: 'Ingresa el importe en USD para esta orden.' });
      return;
    }
    const body = {
      type: values.type,
      description: values.description || null,
      amountUsd: values.amountUsd,
      amountPen: values.amountPen,
      includedInSupplierPayment: values.includedInSupplierPayment
    };
    const options = { onSuccess: () => onOpenChange(false) };
    if (expense) {
      await updateExpense.mutateAsync({ orderId: order.id, expenseId: expense.id, body }, options);
      return;
    }
    await createExpense.mutateAsync({ orderId: order.id, body }, options);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{expense ? 'Editar gasto' : 'Registrar gasto'}</DialogTitle>
          <DialogDescription>
            Registra el costo adicional en la moneda de la orden ({order.currency}). Antes de recibir el primer paquete,
            cada gasto debe tener importe en esa moneda.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <SelectField
            label="Tipo de gasto"
            value={typeField.value}
            onChange={typeField.onChange}
            options={EXPENSE_TYPE_OPTIONS}
            error={errors.type?.message}
          />
          {typeField.value === 'OTHER' && (
            <TextareaField label="Descripción" {...register('description')} error={errors.description?.message} />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Importe (USD)"
              type="number"
              min="0.000001"
              step="0.000001"
              {...register('amountUsd', { setValueAs: (value) => (value === '' ? null : Number(value)) })}
              error={errors.amountUsd?.message}
            />
            <InputField
              label="Importe (PEN)"
              type="number"
              min="0.000001"
              step="0.000001"
              {...register('amountPen', { setValueAs: (value) => (value === '' ? null : Number(value)) })}
              error={errors.amountPen?.message}
            />
          </div>
          <CheckboxField
            label="Este gasto está incluido en el pago al proveedor"
            checked={includedField.value}
            onCheckedChange={includedField.onChange}
          />
          <p className="text-xs text-muted-foreground">
            En LEGACY_V1, la marca «incluido en el pago» es informativa: cada gasto se suma una vez y el pago al
            proveedor no se agrega como otro costo.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Guardando...' : expense ? 'Guardar cambios' : 'Registrar gasto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
