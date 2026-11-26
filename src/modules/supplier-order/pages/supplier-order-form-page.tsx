import { Button } from '@/components/ui/button';
import { useSupplierMutation, useSupplierOrder } from '@/hooks/query/supplier-order';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { SupplierOrderForm } from '../components/supplier-order-form';
import type { SupplierOrderPayload } from '../interfaces/api';

export const SupplierOrderFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: order, isLoading, isError, refetch } = useSupplierOrder(id);
  const { createOrder, updateOrder } = useSupplierMutation();
  const isEdit = Boolean(id);
  const isEditable = useMemo(
    () =>
      Boolean(
        order &&
          ['PREPARING', 'IN_TRANSIT'].includes(order.status) &&
          order.type === 'PURCHASE' &&
          order.products.every((product) => product.type === 'PURCHASE')
      ),
    [order]
  );

  if (isEdit && isLoading) return <p className="py-10 text-center text-muted-foreground">Cargando orden...</p>;
  if (isEdit && isError)
    return (
      <div className="space-y-3 py-10 text-center">
        <p>No se pudo cargar la orden.</p>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          Reintentar
        </Button>
      </div>
    );
  if (isEdit && !order) return <p className="py-10 text-center text-muted-foreground">No se encontró la orden.</p>;
  if (isEdit && order && !isEditable) {
    return (
      <div className="space-y-4 py-10 text-center">
        <h1 className="text-xl font-semibold">Esta orden no se puede editar</h1>
        <p className="text-sm text-muted-foreground">
          Solo se pueden editar órdenes de compra en preparación o en camino. La edición de líneas de compensación
          todavía no está disponible.
        </p>
        <Button type="button" variant="outline" onClick={() => navigate('/compras')}>
          Volver a órdenes
        </Button>
      </div>
    );
  }

  const handleSubmit = (body: SupplierOrderPayload) => {
    if (order) {
      const { type: _type, ...updateBody } = body;
      updateOrder.mutate({ id: order.id, body: updateBody }, { onSuccess: () => navigate('/compras') });
      return Promise.resolve();
    }
    createOrder.mutate({ body }, { onSuccess: () => navigate('/compras') });
    return Promise.resolve();
  };

  return (
    <div>
      <section>
        <h1 className="text-3xl font-bold">{isEdit ? 'Editar orden de compra' : 'Crear orden de compra'}</h1>
        <p className="text-muted-foreground">Registra los datos del proveedor y los productos solicitados.</p>
      </section>
      <SupplierOrderForm
        order={order}
        isPending={createOrder.isPending || updateOrder.isPending}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/compras')}
      />
    </div>
  );
};
