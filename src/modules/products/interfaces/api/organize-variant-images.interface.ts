import type { Image } from './product.interface';

export type OrganizeVariantImagesResponse = Image[];

export interface OrganizeVariantImagesPayload {
  imageIds: string[];
  primaryImageId: string;
}

export interface OrganizeVariantImagesRequest {
  productId: number;
  variantId: number;
  payload: OrganizeVariantImagesPayload;
}
