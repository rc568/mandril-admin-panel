import { z } from '@/lib/zod';

const amount = z
  .number()
  .min(0, 'El importe no puede ser negativo.')
  .max(999999.999999, 'El importe supera el máximo permitido.')
  .refine((value) => value === Number(value.toFixed(6)), 'El importe admite hasta 6 decimales.');

const purchaseProductSchema = z.object({
  lineId: z.string().uuid().optional(),
  productVariantId: z.number().int().positive(),
  type: z.literal('PURCHASE'),
  quantityOrdered: z.number().int().positive('La cantidad debe ser al menos 1.'),
  unitPrice: amount,
  name: z.string(),
  code: z.string(),
  variantAttributes: z.array(
    z.object({ attribute: z.string(), value: z.string(), attributeId: z.number(), valueId: z.number() })
  )
});

export const supplierOrderFormSchema = z.object({
  supplierId: z.string().uuid('Selecciona un proveedor.'),
  currency: z.enum(['PEN', 'USD']),
  includesIgv: z.boolean(),
  supplierPaymentAmount: amount,
  projectedExchangeRate: z.union([z.null(), z.number().positive().max(999999.999999)]),
  trackingNumber: z.string().max(255),
  importPolicy: z.string().max(255),
  observation: z.string(),
  products: z.array(purchaseProductSchema).nonempty('Agrega al menos un producto.')
});

export type SupplierOrderFormValues = z.infer<typeof supplierOrderFormSchema>;
