import { z } from '@/lib/zod';

export const supplierFormSchema = z.object({
  name: z.string().trim().min(1, 'Ingresa el nombre del proveedor.').max(255),
  description: z.string().trim(),
  isActive: z.boolean()
});

export type SupplierFormValues = z.infer<typeof supplierFormSchema>;
