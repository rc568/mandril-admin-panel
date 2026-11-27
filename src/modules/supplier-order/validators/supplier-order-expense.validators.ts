import { z } from '@/lib/zod';

const amount = z.union([
  z.null(),
  z
    .number()
    .positive('El gasto debe ser mayor que cero.')
    .max(999999.999999, 'El gasto supera el máximo permitido.')
    .refine((value) => value === Number(value.toFixed(6)), 'El gasto admite hasta 6 decimales.')
]);

export const supplierOrderExpenseFormSchema = z
  .object({
    type: z.enum(['INTERNATIONAL_SHIPPING', 'CUSTOMS_TAXES', 'LOCAL_FREIGHT', 'OTHER']),
    description: z.string().trim(),
    amountUsd: amount,
    amountPen: amount,
    includedInSupplierPayment: z.boolean()
  })
  .check(({ value, issues }) => {
    if (value.type === 'OTHER' && !value.description) {
      issues.push({
        code: 'custom',
        input: value.description,
        message: 'Describe el gasto adicional.',
        path: ['description']
      });
    }
    if (value.amountUsd === null && value.amountPen === null) {
      issues.push({
        code: 'custom',
        input: value,
        message: 'Registra el importe en al menos una moneda.',
        path: ['amountUsd']
      });
    }
  });

export type SupplierOrderExpenseForm = z.infer<typeof supplierOrderExpenseFormSchema>;
