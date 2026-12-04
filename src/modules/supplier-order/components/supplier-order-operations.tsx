import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { useSupplierOrderWorkflowMutation, useSupplierReceipts } from '@/hooks/query/supplier-order';
import { supplierOrderKeys } from '@/hooks/query/supplier-order/supplier-orders.keys';
import { useQueries } from '@tanstack/react-query';
import { Banknote, Calculator, Info, LockKeyhole, Plus } from 'lucide-react';
import { useState } from 'react';
import { getSupplierOrderReceiptAction } from '../actions';
import type { SupplierOrder } from '../interfaces/api';
import { ProjectedExchangeRateDialog } from './projected-exchange-rate-dialog';
import { SupplierOrderExpensesSection } from './supplier-order-expenses-section';
import { SupplierOrderReceiptCard } from './supplier-order-receipt-card';
import { SupplierOrderReceiptItemsDialog } from './supplier-order-receipt-items-dialog';

interface Props {
  order: SupplierOrder;
}

export const SupplierOrderOperations = ({ order }: Props) => {
  const { data: receipts, isLoading: isLoadingReceipts, isError: receiptsError } = useSupplierReceipts(order.id);
  const receiptDetailsQueries = useQueries({
    queries: (receipts ?? []).map((receipt) => ({
      queryKey: supplierOrderKeys.receipt(order.id, receipt.id),
      queryFn: () => getSupplierOrderReceiptAction({ orderId: order.id, receiptId: receipt.id })
    }))
  });
  const { closeReceiving, calculateCosts } = useSupplierOrderWorkflowMutation();
  const [isCreateReceiptOpen, setIsCreateReceiptOpen] = useState(false);
  const [isRateDialogOpen, setIsRateDialogOpen] = useState(false);
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false);
  const [isCalculateDialogOpen, setIsCalculateDialogOpen] = useState(false);
  const receiptDetails = receiptDetailsQueries.flatMap((query) => (query.data ? [query.data] : []));
  const allReceiptDetailsLoaded =
    !isLoadingReceipts && !receiptsError && receiptDetails.length === (receipts?.length ?? 0);
  const isReceivingStatus = order.status === 'PREPARING' || order.status === 'IN_TRANSIT';
  const canReceivePackages = isReceivingStatus || order.status === 'PARTIALLY_RECEIVED';
  const currentCurrencyExpensesComplete =
    order.currency !== null &&
    order.expenses.every((expense) =>
      order.currency === 'USD' ? expense.amountUsd !== null : expense.amountPen !== null
    );
  const firstReceiptReady =
    order.currency !== null && order.supplierPaymentAmount !== null && currentCurrencyExpensesComplete;
  const canCreateReceipt =
    order.recordOrigin === 'SYSTEM' &&
    order.type === 'PURCHASE' &&
    canReceivePackages &&
    (order.status === 'PARTIALLY_RECEIVED' || firstReceiptReady);
  const canCloseReceiving =
    order.recordOrigin === 'SYSTEM' && order.type === 'PURCHASE' && order.status === 'PARTIALLY_RECEIVED';
  const allReceiptsReviewed = Boolean(
    receipts?.length && receipts.every((receipt) => receipt.reviewStatus === 'COMPLETED')
  );
  const anyReceiptPosted = (receipts ?? []).some((receipt) => receipt.inventoryPosted);
  const canManageExpenses =
    order.recordOrigin === 'SYSTEM' &&
    order.status !== 'CANCELLED' &&
    !isLoadingReceipts &&
    !receiptsError &&
    !anyReceiptPosted;
  const canUpdateRate =
    order.recordOrigin === 'SYSTEM' &&
    order.currency === 'USD' &&
    order.status !== 'CANCELLED' &&
    !isLoadingReceipts &&
    !receiptsError &&
    !anyReceiptPosted;
  const purchaseLines = order.products.filter((line) => line.type === 'PURCHASE');
  const costsReadyToCalculate =
    order.recordOrigin === 'SYSTEM' &&
    (order.status === 'PARTIALLY_RECEIVED' || order.status === 'RECEIVED') &&
    order.costCalculationVersion === 'LEGACY_V1' &&
    order.currency !== null &&
    purchaseLines.length > 0 &&
    currentCurrencyExpensesComplete &&
    !anyReceiptPosted &&
    (order.currency !== 'USD' || order.projectedExchangeRate !== null);
  const calculatedCostsExist =
    purchaseLines.length > 0 && purchaseLines.every((line) => line.calculatedUnitCostPen !== null);

  const handleCloseReceiving = () => {
    closeReceiving.mutate({ orderId: order.id }, { onSuccess: () => setIsCloseDialogOpen(false) });
  };

  return (
    <div className="space-y-4">
      <SupplierOrderExpensesSection order={order} editable={canManageExpenses} />

      <Separator />

      <section className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Recepciones ({receipts?.length ?? 0})</h2>
            <p className="text-xs text-muted-foreground">
              Cada recepción representa un paquete que llegó del proveedor.
            </p>
          </div>
          {canCreateReceipt && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!allReceiptDetailsLoaded}
              onClick={() => setIsCreateReceiptOpen(true)}
            >
              <Plus className="size-4" />
              Registrar paquete
            </Button>
          )}
        </div>
        {canCreateReceipt && !allReceiptDetailsLoaded && !receiptsError && (
          <p className="text-xs text-muted-foreground">
            Cargando las cantidades registradas antes de añadir otro paquete...
          </p>
        )}

        {!canCreateReceipt &&
          isReceivingStatus &&
          order.recordOrigin === 'SYSTEM' &&
          order.status !== 'PARTIALLY_RECEIVED' && (
            <p className="text-xs text-muted-foreground">
              Para registrar la primera recepción, define moneda y pago al proveedor, y completa el importe en la moneda
              de la orden para cada gasto.
            </p>
          )}
        {isLoadingReceipts ? (
          <p className="text-sm text-muted-foreground">Cargando recepciones...</p>
        ) : receiptsError ? (
          <p className="text-sm text-destructive">No se pudieron cargar las recepciones.</p>
        ) : receipts?.length ? (
          <div>
            {receipts.map((receipt, index) => (
              <SupplierOrderReceiptCard
                key={receipt.id}
                order={order}
                receipt={receipt}
                details={receiptDetailsQueries[index]?.data}
                detailsError={receiptDetailsQueries[index]?.isError ?? false}
                onRetryDetails={() => void receiptDetailsQueries[index]?.refetch()}
                allReceiptDetails={receiptDetails}
                receiptCount={receipts.length}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
            Todavía no hay paquetes recibidos.
          </p>
        )}

        {canCloseReceiving && (
          <div className="space-y-2">
            {!allReceiptsReviewed && !isLoadingReceipts && !receiptsError && (
              <p className="text-xs text-muted-foreground">
                {receipts?.length
                  ? 'Completa la revisión de todos los paquetes antes de cerrar la recepción.'
                  : 'Registra y revisa al menos un paquete antes de cerrar la recepción.'}
              </p>
            )}
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={closeReceiving.isPending || isLoadingReceipts || receiptsError || !allReceiptsReviewed}
                onClick={() => setIsCloseDialogOpen(true)}
              >
                <LockKeyhole className="size-4" />
                Cerrar recepción
              </Button>
            </div>
          </div>
        )}
      </section>

      <Separator />

      <section className="space-y-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <div className="flex min-w-0 items-center gap-1">
                  <h2 className="font-semibold">Calculadora de costos</h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-6 shrink-0 text-muted-foreground"
                    aria-label="¿Cómo se calcula?"
                  >
                    <Info className="size-4" />
                  </Button>
                </div>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                collisionPadding={16}
                className="w-[min(20rem,calc(100vw-2rem))] text-sm text-muted-foreground"
              >
                Suma el pago al proveedor y los gastos adicionales registrados para calcular el costo total por
                producto. Si los gastos no incluyen IGV, se suma 18% al costo en soles.
              </PopoverContent>
            </Popover>
            {costsReadyToCalculate && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={calculateCosts.isPending}
                onClick={() => setIsCalculateDialogOpen(true)}
              >
                <Calculator className="size-4" />
                {calculateCosts.isPending
                  ? 'Calculando...'
                  : calculatedCostsExist
                    ? 'Recalcular costos'
                    : 'Calcular costos'}
              </Button>
            )}
          </div>
        </div>
        {order.currency === 'USD' && (
          <div className="flex flex-col justify-between items-start gap-2 text-sm">
            <p>
              Tipo de cambio: <span className="font-medium">{order.projectedExchangeRate ?? 'No definido'}</span>
            </p>
            {canUpdateRate && (
              <Button type="button" size="sm" variant="outline" onClick={() => setIsRateDialogOpen(true)}>
                <Banknote className="size-4" />
                {order.projectedExchangeRate ? 'Editar tipo de cambio' : 'Definir tipo de cambio'}
              </Button>
            )}
          </div>
        )}
        {!costsReadyToCalculate && (
          <p className="text-xs text-muted-foreground">
            {anyReceiptPosted
              ? 'Los costos ya se registraron en inventario y no se pueden volver a calcular.'
              : order.status !== 'PARTIALLY_RECEIVED' && order.status !== 'RECEIVED'
                ? 'El cálculo estará disponible después de registrar una recepción.'
                : purchaseLines.length === 0
                  ? 'La orden no tiene líneas de compra para calcular.'
                  : order.costCalculationVersion !== 'LEGACY_V1'
                    ? 'Esta versión del cálculo todavía no está disponible.'
                    : order.currency === 'USD' && !order.projectedExchangeRate
                      ? 'Define el tipo de cambio antes de calcular el costo en soles.'
                      : 'Completa la moneda y los importes de los gastos en la moneda de la orden.'}
          </p>
        )}
        {calculatedCostsExist && (
          <p className="text-xs text-muted-foreground">
            Los costos están calculados. Revisa los importes por producto antes de registrar paquetes en inventario.
          </p>
        )}
      </section>

      <SupplierOrderReceiptItemsDialog
        order={order}
        receipts={receiptDetails}
        mode="create"
        open={isCreateReceiptOpen}
        onOpenChange={setIsCreateReceiptOpen}
      />
      {canUpdateRate && (
        <ProjectedExchangeRateDialog order={order} open={isRateDialogOpen} onOpenChange={setIsRateDialogOpen} />
      )}

      <Dialog open={isCloseDialogOpen} onOpenChange={setIsCloseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Cerrar la recepción de esta orden?</DialogTitle>
            <DialogDescription>
              No se podrán registrar más paquetes. El backend requiere que todos los paquetes estén revisados antes del
              cierre.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={closeReceiving.isPending}
              onClick={() => setIsCloseDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="button" disabled={closeReceiving.isPending} onClick={handleCloseReceiving}>
              {closeReceiving.isPending ? 'Cerrando...' : 'Cerrar recepción'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCalculateDialogOpen} onOpenChange={setIsCalculateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Calcular los costos de la orden?</DialogTitle>
            <DialogDescription>
              Se distribuirán los gastos entre las líneas de compra y se guardará el costo unitario por producto. No
              cambia el inventario; el ingreso se confirma por cada paquete.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={calculateCosts.isPending}
              onClick={() => setIsCalculateDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={calculateCosts.isPending}
              onClick={() =>
                calculateCosts.mutate({ orderId: order.id }, { onSuccess: () => setIsCalculateDialogOpen(false) })
              }
            >
              {calculateCosts.isPending ? 'Calculando...' : 'Calcular costos'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
