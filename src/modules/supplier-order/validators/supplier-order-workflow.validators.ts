import { z } from '@/lib/zod';

export const createSupplierOrderReceiptSchema = z.object({
  receivedAt: z.string(),
  observation: z.string()
});

export const getSupplierOrderReceiptReviewSchema = (
  remainingByLine: Record<string, number>,
  hasExistingObservation = false
) =>
  z
    .object({
      items: z
        .array(
          z.object({
            supplierOrderProductId: z.string().uuid().optional(),
            productVariantId: z.number().int().positive().optional(),
            displayName: z.string().optional(),
            displayCode: z.string().optional(),
            availableQuantity: z.number().int().min(0).max(2147483647),
            defectiveQuantity: z.number().int().min(0).max(2147483647),
            observation: z.string()
          })
        )
        .nonempty(),
      observation: z.string()
    })
    .check(({ value, issues }) => {
      if (!value.items.some((item) => item.availableQuantity + item.defectiveQuantity > 0)) {
        issues.push({
          code: 'custom',
          input: value.items,
          message: 'Indica al menos una unidad recibida.',
          path: ['items']
        });
      }
      value.items.forEach((item, index) => {
        if (!item.supplierOrderProductId && item.productVariantId === undefined) {
          issues.push({
            code: 'custom',
            input: item.productVariantId,
            message: 'Selecciona la variante del producto no previsto.',
            path: ['items', index, 'productVariantId']
          });
        }
        if (
          !item.supplierOrderProductId &&
          !item.observation.trim() &&
          !value.observation.trim() &&
          !hasExistingObservation
        ) {
          issues.push({
            code: 'custom',
            input: item.observation,
            message: 'Describe el motivo de incluir este producto no previsto.',
            path: ['items', index, 'observation']
          });
        }
        const received = item.availableQuantity + item.defectiveQuantity;
        const remaining = item.supplierOrderProductId ? (remainingByLine[item.supplierOrderProductId] ?? 0) : undefined;
        if (remaining !== undefined && received > remaining) {
          issues.push({
            code: 'custom',
            input: received,
            message: `No puede superar las ${remaining} unidades pendientes.`,
            path: ['items', index, 'availableQuantity']
          });
        }
      });
    });

export type CreateSupplierOrderReceiptForm = z.infer<typeof createSupplierOrderReceiptSchema>;
export type SupplierOrderReceiptReviewForm = z.infer<ReturnType<typeof getSupplierOrderReceiptReviewSchema>>;
