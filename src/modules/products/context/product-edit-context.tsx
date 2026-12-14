import { createContext } from 'react';
import { useProductEditForm } from '../hooks/use-product-edit-form';
import type { VariantAttribute } from '../interfaces/api';

export interface ProductVariantSummary {
  variantId: number;
  code: string;
  availableQuantity: number;
  variantAttributes: VariantAttribute[];
}

type ProductEditContextProps = ReturnType<typeof useProductEditForm> & { productVariants: ProductVariantSummary[] };

export const ProductEditContext = createContext<ProductEditContextProps | null>(null);
