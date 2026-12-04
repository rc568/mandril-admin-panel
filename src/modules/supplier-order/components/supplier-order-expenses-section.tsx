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
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { SupplierOrder, SupplierOrderExpense, SupplierOrderExpenseType } from '../interfaces/api';
import { formatSupplierOrderCurrency } from '../utils/format-supplier-order-currency';
import { SupplierOrderExpenseDialog } from './supplier-order-expense-dialog';

interface Props {
  order: SupplierOrder;
  editable: boolean;
}

const EXPENSE_LABEL: Record<SupplierOrderExpenseType, string> = {
  INTERNATIONAL_SHIPPING: 'Envío internacional',
  CUSTOMS_TAXES: 'Impuestos aduaneros',
  LOCAL_FREIGHT: 'Flete local',
  OTHER: 'Otro gasto'
};

export const SupplierOrderExpensesSection = ({ order, editable }: Props) => {
  const [editingExpense, setEditingExpense] = useState<SupplierOrderExpense | null>(null);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState<SupplierOrderExpense | null>(null);
  const { deleteExpense } = useSupplierOrderWorkflowMutation();

  const openCreate = () => {
    setEditingExpense(null);
    setIsExpenseDialogOpen(true);
  };
  const openEdit = (expense: SupplierOrderExpense) => {
    setEditingExpense(expense);
    setIsExpenseDialogOpen(true);
  };

  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">Gastos de la orden ({order.expenses.length})</h2>
          <p className="text-xs text-muted-foreground">
            Gastos adicionales de la orden, se suman para calcular el costo de cada producto.
          </p>
        </div>
        {editable && (
          <Button type="button" size="sm" variant="outline" onClick={openCreate}>
            <Plus className="size-4" />
            Agregar gasto
          </Button>
        )}
      </div>
      {order.expenses.length === 0 ? (
        <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
          No hay gastos adicionales registrados.
        </p>
      ) : (
        <div className="divide-y rounded-md border px-3">
          {order.expenses.map((expense) => (
            <div key={expense.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{EXPENSE_LABEL[expense.type]}</p>
                {expense.description && <p className="truncate text-xs text-muted-foreground">{expense.description}</p>}
                {expense.includedInSupplierPayment && (
                  <p className="text-xs text-muted-foreground">Incluido en el pago al proveedor</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right text-sm">
                  <p>{expense.amountPen === null ? '—' : formatSupplierOrderCurrency(expense.amountPen, 'PEN')}</p>
                  <p className="text-xs text-muted-foreground">
                    {expense.amountUsd === null ? '—' : formatSupplierOrderCurrency(expense.amountUsd, 'USD')}
                  </p>
                </div>
                {editable && (
                  <div className="flex">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Editar gasto"
                      onClick={() => openEdit(expense)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      aria-label="Eliminar gasto"
                      onClick={() => setDeletingExpense(expense)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {!editable && (
        <p className="text-xs text-muted-foreground">
          Los gastos se bloquean cuando la orden se cancela o sus productos ya se ingresaron al inventario.
        </p>
      )}

      <SupplierOrderExpenseDialog
        key={editingExpense?.id ?? 'new-expense'}
        order={order}
        expense={editingExpense ?? undefined}
        open={isExpenseDialogOpen}
        onOpenChange={(open) => {
          setIsExpenseDialogOpen(open);
          if (!open) setEditingExpense(null);
        }}
      />
      <Dialog open={Boolean(deletingExpense)} onOpenChange={(open) => !open && setDeletingExpense(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar este gasto?</DialogTitle>
            <DialogDescription>El gasto dejará de formar parte del cálculo de costos de la orden.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleteExpense.isPending}
              onClick={() => setDeletingExpense(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteExpense.isPending || !deletingExpense}
              onClick={() =>
                deletingExpense &&
                deleteExpense.mutate(
                  { orderId: order.id, expenseId: deletingExpense.id },
                  { onSuccess: () => setDeletingExpense(null) }
                )
              }
            >
              {deleteExpense.isPending ? 'Eliminando...' : 'Eliminar gasto'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
