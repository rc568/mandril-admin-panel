import type { Image } from './product.interface';

export type UploadVariantImageResponse = Image;

export interface UploadVariantImageRequest {
  productId: number;
  variantId: number;
  file: File;
}
