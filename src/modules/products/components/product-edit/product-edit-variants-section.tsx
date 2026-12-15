import { useFormContext, useWatch } from 'react-hook-form';
import { useProductEditContext } from '../../hooks/use-product-edit-context';
import type { EditProductForm } from '../../interfaces/ui';
import { ProductVariantsSectionUI } from '../common/product-variants-section-ui';
import { ProductEditVariantCard } from './product-edit-variant-card';

export const ProductEditVariantsSection = () => {
  const { control } = useFormContext<EditProductForm>();
  const { productId, productVariants, variantsFields, appendVariant, removeVariant } = useProductEditContext();
  const attributesFieldWatch = useWatch({ control: control, name: 'attributesId' }) ?? [];

  return (
    <ProductVariantsSectionUI
      attributesSelectedCount={attributesFieldWatch.length}
      onAppend={appendVariant}
      onRemove={removeVariant}
      productId={productId}
      productVariants={productVariants}
      variantsField={variantsFields.map((v) => ({ id: v.id, variantId: v.variantId }))}
      VariantCard={ProductEditVariantCard}
    />
  );
};
