import { filterChangedFormFields } from '@/lib/react-hook-form/utils';
import type { FormState } from 'react-hook-form';
import type { EditProductPayload } from '../interfaces/api';
import type { EditProductForm } from '../interfaces/ui';

const optionalVariantFields = [
  'warrantyMonths',
  'lengthCm',
  'widthCm',
  'heightCm',
  'weightGrams',
  'packageLengthCm',
  'packageWidthCm',
  'packageHeightCm',
  'stockAlertThreshold',
  'offerPrice',
  'offerStartsAt',
  'offerEndsAt'
] as const;

export const getProductEditPayload = (
  dataForm: EditProductForm,
  dirtyFields: FormState<EditProductForm>['dirtyFields']
): EditProductPayload => {
  const { variants: _, attributesId: __, ...generalDirtyFields } = dirtyFields;
  const { attributesId: attributesIdForm, variants: variantsForm } = dataForm;

  const generalDataPayload = filterChangedFormFields(generalDirtyFields, dataForm);

  const hasAttributeChanges = dirtyFields.attributesId?.some((attribute) => attribute !== undefined) ?? false;
  const hasVariantFieldsChanges =
    hasAttributeChanges || (dirtyFields.variants?.some((variant) => variant !== undefined) ?? false);
  const shouldIncludeAttributes =
    hasAttributeChanges || Boolean(hasVariantFieldsChanges && variantsForm?.length && attributesIdForm?.length);

  const variantsPayload = variantsForm?.map((variantForm, index) => {
    const dirtyVariant = dirtyFields.variants?.[index] as Record<string, unknown> | undefined;
    const isNewVariant = variantForm.variantId === undefined;
    const serializedVariant: Record<string, unknown> = {
      ...(variantForm.variantId !== undefined ? { variantId: variantForm.variantId } : {}),
      price: variantForm.price,
      purchasePrice: variantForm.purchasePrice,
      isActive: variantForm.isActive
    };

    for (const field of optionalVariantFields) {
      if (isNewVariant || dirtyVariant?.[field] === true) {
        const value = variantForm[field];
        if (value !== undefined) serializedVariant[field] = value;
      }
    }

    if (variantForm.attributes && variantForm.attributes.length > 0) {
      serializedVariant.attributes = variantForm.attributes;
    }

    return serializedVariant;
  });

  const payload: EditProductPayload = {
    ...(generalDataPayload ?? {}),
    ...(hasVariantFieldsChanges && variantsPayload ? { variants: variantsPayload } : {}),
    ...(shouldIncludeAttributes ? { attributesId: attributesIdForm } : {})
  };

  return payload;
};
