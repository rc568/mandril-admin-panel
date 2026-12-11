import { useProductMutation } from '@/hooks/query';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useForm } from 'react-hook-form';
import type { CreateProductForm, ProductMapped } from '../interfaces/ui';
import { productCreateCleanPayload } from '../utils/product-create-clean-payload';
import { createProductSchema } from '../validators/product.validators';

interface Props {
  onCreateSuccess: (data: ProductMapped) => void;
}

export const useProductCreateSubmit = ({ onCreateSuccess }: Props) => {
  const { createProduct } = useProductMutation();

  const form = useForm<CreateProductForm>({
    resolver: standardSchemaResolver(createProductSchema),
    defaultValues: {
      isActive: true,
      variants: [
        {
          attributes: [],
          price: 0,
          purchasePrice: 0,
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
        }
      ]
    }
  });

  const { handleSubmit } = form;

  const onSubmit = async (newProduct: CreateProductForm) => {
    const payload = productCreateCleanPayload(newProduct);

    await createProduct.mutateAsync(payload, {
      onSuccess: (res) => onCreateSuccess(res)
    });
  };

  return {
    form,
    onSubmit: handleSubmit(onSubmit),
    isPending: createProduct.isPending
  };
};
