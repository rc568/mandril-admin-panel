import { getSupplierOrderReceiptAction, getSupplierOrderReceiptsAction } from '@/modules/supplier-order/actions';
import { useQuery } from '@tanstack/react-query';
import { supplierOrderKeys } from './supplier-orders.keys';

export const useSupplierReceipts = (orderId?: string) =>
  useQuery({
    queryKey: supplierOrderKeys.receipts(orderId),
    queryFn: () => getSupplierOrderReceiptsAction({ orderId: orderId! }),
    enabled: Boolean(orderId)
  });

export const useSupplierReceipt = (orderId?: string, receiptId?: string) =>
  useQuery({
    queryKey: supplierOrderKeys.receipt(orderId, receiptId),
    queryFn: () => getSupplierOrderReceiptAction({ orderId: orderId!, receiptId: receiptId! }),
    enabled: Boolean(orderId && receiptId)
  });
