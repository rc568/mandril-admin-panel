import type { PropsWithChildren } from 'react';
import { useProductEditForm } from '../hooks/use-product-edit-form';
import { ProductEditContext, type ProductVariantSummary } from './product-edit-context';

interface Props extends PropsWithChildren {
  productId: number;
  productVariants: ProductVariantSummary[];
}

export const ProductEditProvider = ({ productId, productVariants, children }: Props) => {
  const editFormValues = useProductEditForm();
  const value = {
    ...editFormValues,
    productId,
    productVariants
  };

  return <ProductEditContext value={value}>{children}</ProductEditContext>;
};
