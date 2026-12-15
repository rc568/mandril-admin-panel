import { uploadProductVariantImage } from '../api/products.api';
import type { UploadVariantImageRequest } from '../interfaces/api';

export const uploadProductVariantImageAction = ({ productId, variantId, file }: UploadVariantImageRequest) =>
  uploadProductVariantImage(productId, variantId, file);
