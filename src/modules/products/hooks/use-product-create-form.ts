import { useFieldArray, useFormContext } from 'react-hook-form';
import type { CreateProductForm } from '../interfaces/ui';

export const useProductCreateForm = () => {
  const { getValues, setValue } = useFormContext<CreateProductForm>();

  const variantsFA = useFieldArray<CreateProductForm, 'variants'>({
    name: 'variants'
  });

  const attributesFA = useFieldArray<CreateProductForm, 'attributesId'>({
    name: 'attributesId'
  });

  const selectedAttributesId = attributesFA.fields.map((attr) => attr.attributeId);

  const checkedAttributeId = (attributeId: number) => {
    const attributes = getValues('attributesId') ?? [];
    const variants = getValues('variants') ?? [];

    const index = attributes.findIndex((attrField) => attrField.attributeId === attributeId);
    const newAttributesLength = index >= 0 ? attributes.length - 1 : attributes.length + 1;

    if (index >= 0) {
      attributesFA.remove(index);
      variants.forEach((variant, variantIndex) => {
        setValue(
          `variants.${variantIndex}.attributes`,
          variant.attributes?.filter((attribute) => attribute.attributeId !== attributeId) ?? [],
          { shouldDirty: true, shouldValidate: true }
        );
      });
    } else {
      attributesFA.append({ attributeId: attributeId });
    }

    if (newAttributesLength > 0 && variants.length === 1) {
      return variantsFA.append({
        price: 0,
        purchasePrice: 0,
        attributes: [],
        warrantyMonths: undefined,
        lengthCm: undefined,
        widthCm: undefined,
        heightCm: undefined,
        weightGrams: undefined,
        packageLengthCm: undefined,
        packageWidthCm: undefined,
        packageHeightCm: undefined,
        stockAlertThreshold: undefined,
        offerPrice: undefined,
        offerStartsAt: undefined,
        offerEndsAt: undefined,
        isActive: true
      });
    }

    if (newAttributesLength <= 0 && variants.length > 1) {
      variantsFA.remove(variants.map((_, index) => index).slice(1));
      setValue(`variants.${0}.attributes`, []);
    }
  };

  const clearAttributes = () => {
    const variants = getValues('variants');
    variantsFA.remove(variants.map((_, index) => index).slice(1));
    setValue(`variants.${0}.attributes`, []);
    attributesFA.remove();
  };

  return {
    variantsFA,
    attributesFA,
    selectedAttributesId,
    checkedAttributeId,
    clearAttributes
  };
};
