import { InputField } from '@/components/common/form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useSupplierMutation } from '@/hooks/query/supplier-order';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { SupplierOrder } from '../interfaces/api';
import { z } from '@/lib/zod';

const schema = z.object({
  rate: z
    .number()
    .positive('El tipo de cambio debe ser mayor que cero.')
    .max(999999.999999, 'El tipo de cambio supera el máximo permitido.')
    .refine((value) => value === Number(value.toFixed(6)), 'Admite hasta 6 decimales.')
});

type FormValues = z.infer<typeof schema>;

interface Props {
  order: SupplierOrder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ProjectedExchangeRateDialog = ({ order, open, onOpenChange }: Props) => {
  const { updateExchangeRate } = useSupplierMutation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: { rate: order.projectedExchangeRate === null ? undefined : Number(order.projectedExchangeRate) }
  });
  useEffect(() => {
    if (!open) return;
    reset({ rate: order.projectedExchangeRate === null ? undefined : Number(order.projectedExchangeRate) });
  }, [open, order.projectedExchangeRate, reset]);
  const onSubmit = handleSubmit(async ({ rate }) => {
    await updateExchangeRate.mutateAsync(
      { id: order.id, body: { projectedExchangeRate: rate } },
      { onSuccess: () => onOpenChange(false) }
    );
  });
  const onClearRate = async () => {
    await updateExchangeRate.mutateAsync(
      { id: order.id, body: { projectedExchangeRate: null } },
      { onSuccess: () => onOpenChange(false) }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tipo de cambio proyectado</DialogTitle>
          <DialogDescription>
            Solo se necesita para calcular el costo en soles de una orden en USD. Puede cambiarse o quitarse mientras
            los costos no se hayan registrado en inventario.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <InputField
            label="PEN por USD"
            type="number"
            min="0.000001"
            step="0.000001"
            {...register('rate', { valueAsNumber: true })}
            error={errors.rate?.message}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updateExchangeRate.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            {order.projectedExchangeRate !== null && (
              <Button type="button" variant="ghost" disabled={updateExchangeRate.isPending} onClick={onClearRate}>
                {updateExchangeRate.isPending ? 'Guardando...' : 'Quitar tipo de cambio'}
              </Button>
            )}
            <Button type="submit" disabled={updateExchangeRate.isPending}>
              {updateExchangeRate.isPending ? 'Guardando...' : 'Guardar tipo de cambio'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
