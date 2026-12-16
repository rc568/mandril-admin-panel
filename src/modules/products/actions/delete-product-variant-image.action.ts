import { deleteProductVariantImage } from '../api/products.api';
import type { DeleteVariantImageRequest } from '../interfaces/api';

export const deleteProductVariantImageAction = (request: DeleteVariantImageRequest) =>
  deleteProductVariantImage(request);
