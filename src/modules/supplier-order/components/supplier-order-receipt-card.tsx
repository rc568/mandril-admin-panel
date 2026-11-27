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
import { formatDate } from '@/lib/date-utils';
import { Check, PackageCheck, Warehouse } from 'lucide-react';
import { useState } from 'react';
import type { SupplierOrder, SupplierOrderReceipt, SupplierOrderReceiptWithItems } from '../interfaces/api';
import { ReviewSupplierOrderReceiptDialog } from './review-supplier-order-receipt-dialog';

interface Props {
  order: SupplierOrder;
  receipt: SupplierOrderReceipt;
  details?: SupplierOrderReceiptWithItems;
  detailsError: boolean;
  onRetryDetails: () => void;
  allReceiptDetails: SupplierOrderReceiptWithItems[];
  receiptCount: number;
}

export const SupplierOrderReceiptCard = ({
  order,
  receipt,
  details,
  detailsError,
  onRetryDetails,
  allReceiptDetails,
  receiptCount
}: Props) => {
  const { postReceiptToInventory } = useSupplierOrderWorkflowMutation();
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isPostConfirmationOpen, setIsPostConfirmationOpen] = useState(false);
  const purchaseLines = order.products.filter((line) => line.type === 'PURCHASE');
  const costsReady = purchaseLines.length > 0 && purchaseLines.every((line) => line.calculatedUnitCostPen !== null);
  const canReview =
    order.recordOrigin === 'SYSTEM' &&
    order.type === 'PURCHASE' &&
    (order.status === 'PARTIALLY_RECEIVED' || order.status === 'RECEIVED') &&
    receipt.reviewStatus === 'PENDING' &&
    purchaseLines.length > 0;
  const canPost =
    order.recordOrigin === 'SYSTEM' &&
    (order.status === 'PARTIALLY_RECEIVED' || order.status === 'RECEIVED') &&
    receipt.reviewStatus === 'COMPLETED' &&
    !receipt.inventoryPosted &&
    costsReady &&
    Boolean(details?.items.length);

  return (
    <article className="space-y-3 rounded-md border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Paquete #{receipt.sequenceNumber}</p>
          <p className="text-xs text-muted-foreground">Llegó {formatDate(receipt.receivedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border px-2 py-1">
            {receipt.reviewStatus === 'COMPLETED' ? 'Revisado' : 'Pendiente de revisión'}
          </span>
          <span className="rounded-full border px-2 py-1">
            {receipt.inventoryPosted ? 'Ingresado a inventario' : 'Sin ingreso a inventario'}
          </span>
        </div>
      </div>

      {receipt.observation && <p className="text-sm text-muted-foreground">{receipt.observation}</p>}
      {details ? (
        details.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">El paquete todavía no tiene productos revisados.</p>
        ) : (
          <div className="divide-y rounded border px-3">
            {details.items.map((item) => {
              const orderLine = order.products.find((line) => line.id === item.supplierOrderProductId);
              const productName =
                orderLine?.productVariant.productParent.name ??
                `Producto no previsto · Variante #${item.productVariantId}`;
              return (
                <div key={item.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                  <span>{productName}</span>
                  <span className="text-right text-muted-foreground">
                    {item.availableQuantity} disponibles · {item.defectiveQuantity} defectuosas
                  </span>
                </div>
              );
            })}
          </div>
        )
      ) : detailsError ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-destructive">No se pudo cargar el contenido del paquete.</p>
          <Button type="button" size="sm" variant="outline" onClick={onRetryDetails}>
            Reintentar
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Cargando contenido del paquete...</p>
      )}

      <div className="flex flex-wrap gap-2">
        {canReview && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!details || allReceiptDetails.length !== receiptCount}
            onClick={() => setIsReviewOpen(true)}
          >
            <Check className="size-4" />
            Revisar paquete
          </Button>
        )}
        {canPost && (
          <Button
            type="button"
            size="sm"
            disabled={postReceiptToInventory.isPending}
            onClick={() => setIsPostConfirmationOpen(true)}
          >
            <Warehouse className="size-4" />
            Registrar en inventario
          </Button>
        )}
        {receipt.reviewStatus === 'COMPLETED' && !receipt.inventoryPosted && !costsReady && (
          <p className="self-center text-xs text-muted-foreground">
            Calcula el costo final antes de ingresar este paquete.
          </p>
        )}
        {receipt.inventoryPosted && (
          <span className="inline-flex items-center gap-1 self-center text-xs text-success">
            <PackageCheck className="size-4" />
            Stock actualizado
          </span>
        )}
      </div>

      <ReviewSupplierOrderReceiptDialog
        order={order}
        receipt={receipt}
        receipts={allReceiptDetails}
        open={isReviewOpen}
        onOpenChange={setIsReviewOpen}
      />
      <Dialog open={isPostConfirmationOpen} onOpenChange={setIsPostConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Registrar el paquete en inventario?</DialogTitle>
            <DialogDescription>
              Las unidades disponibles y defectuosas se agregarán a sus saldos correspondientes. El movimiento quedará
              registrado y no se puede repetir.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={postReceiptToInventory.isPending}
              onClick={() => setIsPostConfirmationOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={postReceiptToInventory.isPending}
              onClick={() =>
                postReceiptToInventory.mutate(
                  { orderId: order.id, receiptId: receipt.id },
                  { onSuccess: () => setIsPostConfirmationOpen(false) }
                )
              }
            >
              {postReceiptToInventory.isPending ? 'Registrando...' : 'Confirmar ingreso'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
};
