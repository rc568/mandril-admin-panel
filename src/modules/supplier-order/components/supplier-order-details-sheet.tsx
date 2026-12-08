import { BaseBadge } from '@/components/common/base-badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useSupplierMutation, useSupplierOrder } from '@/hooks/query/supplier-order';
import { formatDate } from '@/lib/date-utils';
import { ArrowRight, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  SUPPLIER_ORDER_REVIEW_STATUS_CONFIG,
  SUPPLIER_ORDER_STATUS_CONFIG
} from '../constants/supplier-order.constants';
import type { SupplierOrder } from '../interfaces/api';
import { formatSupplierOrderCurrency } from '../utils/format-supplier-order-currency';
import { SupplierOrderOperations } from './supplier-order-operations';

interface Props {
  order: SupplierOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SupplierOrderDetailsSheet = ({ order, open, onOpenChange }: Props) => {
  const navigate = useNavigate();
  const { data: latestOrder, isLoading } = useSupplierOrder(open ? order?.id : undefined);
  const { markInTransit, cancelOrder } = useSupplierMutation();
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  if (!order) return null;
  const current = latestOrder ?? order;
  const isEditable = current.status === 'PREPARING' || current.status === 'IN_TRANSIT';
  const isPurchase = current.type === 'PURCHASE' && current.products.every((product) => product.type === 'PURCHASE');
  const isPending = markInTransit.isPending || cancelOrder.isPending;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="border-b px-6">
            <SheetTitle>DETALLE DE ORDEN DE COMPRA</SheetTitle>
            <SheetDescription asChild>
              <div>
                <span className="block">
                  {current.supplier.name} · {current.id.slice(0, 8)}
                </span>
                <span className="block">
                  {formatDate(current.createdAt)} · {SUPPLIER_ORDER_STATUS_CONFIG[current.status].label}
                </span>
                <div className="pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={!isEditable || !isPurchase || isPending}
                    onClick={() => {
                      navigate(`/compras/editar/${current.id}`);
                      onOpenChange(false);
                    }}
                  >
                    <Pencil className="size-4" />
                    Editar orden
                  </Button>
                  {(!isEditable || !isPurchase) && (
                    <p className="pt-2 text-center text-xs text-muted-foreground">
                      Solo se pueden editar órdenes de compra en preparación o en camino.
                    </p>
                  )}
                </div>
              </div>
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 px-6 pb-8">
            {isLoading && <p className="text-xs text-muted-foreground">Actualizando información...</p>}
            <section className="grid gap-3 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Moneda</p>
                <p>{current.currency ?? 'Sin dato'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pago al proveedor</p>
                <p>
                  {current.supplierPaymentAmount === null
                    ? 'Sin dato'
                    : formatSupplierOrderCurrency(current.supplierPaymentAmount, current.currency ?? 'PEN')}
                </p>
              </div>
              {current.currency === 'USD' && (
                <div>
                  <p className="text-xs text-muted-foreground">Tipo de cambio proyectado</p>
                  <p>{current.projectedExchangeRate ?? 'Sin definir'}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">Revisión de recepciones</p>
                <p>
                  {current.reviewStatus
                    ? SUPPLIER_ORDER_REVIEW_STATUS_CONFIG[current.reviewStatus].label
                    : 'No recibido'}
                </p>
              </div>
              {current.trackingNumber && (
                <div>
                  <p className="text-xs text-muted-foreground">Número de seguimiento (tracking)</p>
                  <p>{current.trackingNumber}</p>
                </div>
              )}
              {current.importPolicy && (
                <div>
                  <p className="text-xs text-muted-foreground">Póliza de importación</p>
                  <p>{current.importPolicy}</p>
                </div>
              )}
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Productos de la orden ({current.products.length})</h2>
              <div className="divide-y rounded-lg border px-4">
                {current.products.map((product) => (
                  <div key={product.id} className="flex flex-wrap items-stretch justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium">{product.productVariant.productParent.name}</p>
                      {product.productVariant.variantAttributes.length > 0 && (
                        <div className="flex flex-wrap gap-1 py-1">
                          {product.productVariant.variantAttributes.map((attribute) => (
                            <BaseBadge
                              key={`${attribute.attributeId}-${attribute.valueId}`}
                              label={`${attribute.attribute}: ${attribute.value}`}
                              variant="variantAttribute"
                            />
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {product.productVariant.code} · {product.type === 'PURCHASE' ? 'Compra' : 'Compensación'} ·{' '}
                        {product.quantityOrdered} unidades
                      </p>
                    </div>
                    <div className="text-right">
                      <p>
                        {product.unitPrice === null
                          ? 'Sin precio'
                          : formatSupplierOrderCurrency(product.unitPrice, current.currency ?? 'PEN')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Subtotal:{' '}
                        {product.subtotalPrice
                          ? formatSupplierOrderCurrency(product.subtotalPrice, current.currency ?? 'PEN')
                          : '—'}
                      </p>
                    </div>
                    {current.recordOrigin === 'SYSTEM' && product.type === 'PURCHASE' && (
                      <div className="space-y-1 text-xs font-medium w-full text-right">
                        <p>
                          Costo unitario final calculado ({current.currency ?? 'moneda de la orden'}):{' '}
                          {product.calculatedUnitCost === null
                            ? 'Pendiente de cálculo'
                            : formatSupplierOrderCurrency(product.calculatedUnitCost, current.currency ?? 'PEN')}
                        </p>
                        <p>
                          Costo unitario final en PEN:{' '}
                          {product.calculatedUnitCostPen === null
                            ? 'Pendiente de cálculo'
                            : formatSupplierOrderCurrency(product.calculatedUnitCostPen, 'PEN')}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
            {open &&
              current.recordOrigin === 'SYSTEM' &&
              (current.type === 'PURCHASE' ? (
                <SupplierOrderOperations order={current} />
              ) : (
                <section className="space-y-2 rounded-lg border p-4">
                  <h2 className="font-semibold">Recepción de compensaciones</h2>
                  <p className="text-sm text-muted-foreground">
                    Este flujo requiere vincular cada paquete con una incidencia abierta. No se encuentra habilitado
                  </p>
                </section>
              ))}
            {current.observation && (
              <section className="space-y-2">
                <h2 className="font-semibold">Observaciones</h2>
                <p className="rounded-lg border bg-muted/30 p-4 text-sm">{current.observation}</p>
              </section>
            )}
            {(current.status === 'PREPARING' || isEditable) && (
              <>
                <Separator />
                <div className="grid gap-2 sm:grid-cols-2">
                  {current.status === 'PREPARING' && (
                    <Button type="button" disabled={isPending} onClick={() => markInTransit.mutate({ id: current.id })}>
                      <ArrowRight className="size-4" />
                      Marcar en camino
                    </Button>
                  )}
                  {isEditable && (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={isPending}
                      onClick={() => setIsCancelDialogOpen(true)}
                    >
                      Cancelar orden
                    </Button>
                  )}
                </div>
              </>
            )}
            {!isPurchase && (
              <p className="text-xs text-muted-foreground">
                La edición de órdenes de compensación estará disponible cuando el flujo de incidencias esté habilitado
                en el backend.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Cancelar esta orden?</DialogTitle>
            <DialogDescription>Esta acción cierra la orden y no se puede revertir desde el frontend.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsCancelDialogOpen(false)}>
              Volver
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelOrder.isPending}
              onClick={() => cancelOrder.mutate({ id: current.id }, { onSuccess: () => setIsCancelDialogOpen(false) })}
            >
              {cancelOrder.isPending ? 'Cancelando...' : 'Confirmar cancelación'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
