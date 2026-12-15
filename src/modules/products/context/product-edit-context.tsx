import { createContext } from 'react';
import { useProductEditForm } from '../hooks/use-product-edit-form';
import type { Image, VariantAttribute } from '../interfaces/api';

export interface ProductVariantSummary {
  variantId: number;
  code: string;
  availableQuantity: number;
  variantAttributes: VariantAttribute[];
  images: Image[];
}

type ProductEditContextProps = ReturnType<typeof useProductEditForm> & {
  productId: number;
  productVariants: ProductVariantSummary[];
};

export const ProductEditContext = createContext<ProductEditContextProps | null>(null);
