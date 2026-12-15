import { organizeProductVariantImages } from '../api/products.api';
import type { OrganizeVariantImagesRequest } from '../interfaces/api';

export const organizeProductVariantImagesAction = ({ productId, variantId, payload }: OrganizeVariantImagesRequest) =>
  organizeProductVariantImages(productId, variantId, payload);
