import { InputField, TextareaField } from '@/components/common/form';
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
import { useForm } from 'react-hook-form';
import type { SupplierOrder } from '../interfaces/api';
import {
  createSupplierOrderReceiptSchema,
  type CreateSupplierOrderReceiptForm
} from '../validators/supplier-order-workflow.validators';

interface Props {
  order: SupplierOrder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateSupplierOrderReceiptDialog = ({ order, open, onOpenChange }: Props) => {
  const { createReceipt } = useSupplierOrderWorkflowMutation();
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CreateSupplierOrderReceiptForm>({
    resolver: standardSchemaResolver(createSupplierOrderReceiptSchema),
    defaultValues: { receivedAt: '', observation: '' }
  });
  const onSubmit = handleSubmit(async (values) => {
    const body = {
      ...(values.receivedAt ? { receivedAt: new Date(values.receivedAt).toISOString() } : {}),
      observation: values.observation.trim() || null
    };
    await createReceipt.mutateAsync({ orderId: order.id, body }, { onSuccess: () => onOpenChange(false) });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar paquete recibido</DialogTitle>
          <DialogDescription>
            Esto crea una recepción pendiente de revisión. El inventario no cambiará hasta revisar y registrar las
            unidades.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <InputField
            label="Fecha y hora de llegada (opcional)"
            type="datetime-local"
            {...register('receivedAt')}
            error={errors.receivedAt?.message}
          />
          <TextareaField
            label="Observación del paquete (opcional)"
            {...register('observation')}
            error={errors.observation?.message}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createReceipt.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={createReceipt.isPending}>
              {createReceipt.isPending ? 'Registrando...' : 'Registrar paquete'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
