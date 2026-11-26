import { CheckboxField, InputField, TextareaField } from '@/components/common/form';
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
import { useController, useForm } from 'react-hook-form';
import type { Supplier } from '../interfaces/api';
import { supplierFormSchema, type SupplierFormValues } from '../validators/supplier.validators';

interface Props {
  supplier?: Supplier | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SupplierFormDialog = ({ supplier, open, onOpenChange }: Props) => {
  const { createSupplier, updateSupplier } = useSupplierMutation();
  const mutationPending = createSupplier.isPending || updateSupplier.isPending;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<SupplierFormValues>({
    resolver: standardSchemaResolver(supplierFormSchema),
    defaultValues: {
      name: supplier?.name ?? '',
      description: supplier?.description ?? '',
      isActive: supplier?.isActive ?? true
    }
  });
  const { field: isActiveField } = useController({ control, name: 'isActive' });

  const onSubmit = handleSubmit(async ({ name, description, isActive }) => {
    const body = { name, description: description || undefined, isActive };
    if (supplier) {
      await updateSupplier.mutateAsync({ id: supplier.id, body }, { onSuccess: () => onOpenChange(false) });
      return;
    }
    await createSupplier.mutateAsync({ body }, { onSuccess: () => onOpenChange(false) });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{supplier ? 'Editar proveedor' : 'Crear proveedor'}</DialogTitle>
          <DialogDescription>
            {supplier
              ? 'Actualiza los datos del proveedor.'
              : 'Registra un proveedor para usarlo en órdenes de compra.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <InputField
            label="Nombre"
            maxLength={255}
            autoComplete="organization"
            {...register('name')}
            error={errors.name?.message}
          />
          <TextareaField
            label="Descripción (opcional)"
            maxLength={1000}
            {...register('description')}
            error={errors.description?.message}
          />
          <CheckboxField
            label="Proveedor activo"
            checked={isActiveField.value}
            onCheckedChange={isActiveField.onChange}
          />
          <DialogFooter>
            <Button type="button" variant="outline" disabled={mutationPending} onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={mutationPending}>
              {mutationPending ? 'Guardando...' : supplier ? 'Guardar cambios' : 'Crear proveedor'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
