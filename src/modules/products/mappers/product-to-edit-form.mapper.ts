import type { EditProductForm, ProductMapped } from '../interfaces/ui';

export const mapProductToEditForm = (product: ProductMapped): EditProductForm => {
  return {
    name: product.name,
    slug: product.slug,
    description: product.description ?? undefined,
    isActive: product.isActive,
    catalogId: product.catalog.id,
    categoryId: product.category.id,
    attributesId: product.attributes.map((attr) => ({ attributeId: attr.id })),
    variants: product.productVariant.map((pv) => {
      return {
        variantId: pv.id,
        isActive: pv.isActive,
        price: parseFloat(pv.price),
        purchasePrice: parseFloat(pv.purchasePrice),
        warrantyMonths: pv.warrantyMonths ?? undefined,
        lengthCm: pv.lengthCm === null ? undefined : Number(pv.lengthCm),
        widthCm: pv.widthCm === null ? undefined : Number(pv.widthCm),
        heightCm: pv.heightCm === null ? undefined : Number(pv.heightCm),
        weightGrams: pv.weightGrams === null ? undefined : Number(pv.weightGrams),
        packageLengthCm: pv.packageLengthCm === null ? undefined : Number(pv.packageLengthCm),
        packageWidthCm: pv.packageWidthCm === null ? undefined : Number(pv.packageWidthCm),
        packageHeightCm: pv.packageHeightCm === null ? undefined : Number(pv.packageHeightCm),
        stockAlertThreshold: pv.stockAlertThreshold ?? undefined,
        offerPrice: pv.offerPrice === null ? undefined : Number(pv.offerPrice),
        offerStartsAt: pv.offerStartsAt ?? undefined,
        offerEndsAt: pv.offerEndsAt ?? undefined,
        attributes: pv.variantAttributes.map((va) => ({ attributeId: va.attributeId, valueId: va.valueId }))
      };
    })
  };
};
