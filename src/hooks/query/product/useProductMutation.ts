import { useApiMutation } from '@/hooks/common/useApiMutation';
import { queryClient } from '@/lib/tanstack-query/query-client';
import {
  createProductAction,
  deleteProductVariantImageAction,
  editProductAction,
  organizeProductVariantImagesAction,
  uploadProductVariantImageAction
} from '@/modules/products/actions';
import { messages } from '@/modules/products/constants/products.messages';
import type {
  CreateProductPayload,
  DeleteVariantImageRequest,
  DeleteVariantImageResponse,
  EditProductPayload,
  OrganizeVariantImagesRequest,
  OrganizeVariantImagesResponse,
  UploadVariantImageRequest,
  UploadVariantImageResponse
} from '@/modules/products/interfaces/api';
import type { ProductMapped } from '@/modules/products/interfaces/ui';
import { productKeys } from './products.keys';

export const useProductMutation = () => {
  const createProduct = useApiMutation<ProductMapped, CreateProductPayload>({
    mutationFn: createProductAction,
    successMessage: messages.PRODUCT_CREATED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.lists() })
  });

  const editMutation = useApiMutation<ProductMapped, { id: string; body: EditProductPayload }>({
    mutationFn: editProductAction,
    successMessage: messages.PRODUCT_UPDATED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.lists() })
  });

  const uploadVariantImage = useApiMutation<UploadVariantImageResponse, UploadVariantImageRequest>({
    mutationFn: uploadProductVariantImageAction,
    successMessage: messages.VARIANT_IMAGE_UPLOADED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.details() })
  });

  const organizeVariantImages = useApiMutation<OrganizeVariantImagesResponse, OrganizeVariantImagesRequest>({
    mutationFn: organizeProductVariantImagesAction,
    successMessage: messages.VARIANT_IMAGES_ORGANIZED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.details() })
  });

  const deleteVariantImage = useApiMutation<DeleteVariantImageResponse, DeleteVariantImageRequest>({
    mutationFn: deleteProductVariantImageAction,
    successMessage: messages.VARIANT_IMAGE_DELETED,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.details() })
  });

  return {
    createProduct,
    editMutation,
    uploadVariantImage,
    organizeVariantImages,
    deleteVariantImage
  };
};
