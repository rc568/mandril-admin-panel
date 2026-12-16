import { baseApi } from '@/lib/axios/api';
import type {
  CreateProductPayload,
  CreateProductResponse,
  DeleteVariantImageRequest,
  DeleteVariantImageResponse,
  EditProductPayload,
  EditProductResponse,
  GetProductByIdApiResponse,
  GetProductsApiResponse,
  GetProductsQueryParams,
  GetSearchProductVariantsApiResponse,
  GetSearchProductVariantsQueryParams,
  OrganizeVariantImagesPayload,
  OrganizeVariantImagesResponse,
  UploadVariantImageResponse
} from '../interfaces/api';

export const getProducts = async (params: GetProductsQueryParams) => {
  const response = await baseApi.get<GetProductsApiResponse>('/products', {
    params: params
  });

  return response.data;
};

export const getSearchProductVariants = async (params?: GetSearchProductVariantsQueryParams) => {
  const response = await baseApi.get<GetSearchProductVariantsApiResponse>('/products/variants/search', {
    params: params
  });

  return response.data;
};

export const getProductById = async (id: string) => {
  const response = await baseApi.get<GetProductByIdApiResponse>(`/products/${id}`);
  return response.data;
};

export const createProduct = async (body: CreateProductPayload) => {
  const response = await baseApi.post<CreateProductResponse>('/products', body);
  return response.data;
};

export const editProduct = async (id: string, body: EditProductPayload) => {
  const response = await baseApi.patch<EditProductResponse>(`/products/${id}`, body);
  return response.data;
};

export const uploadProductVariantImage = async (productId: number, variantId: number, file: File) => {
  const formData = new FormData();
  formData.append('image', file);
  const response = await baseApi.post<UploadVariantImageResponse>(
    `/products/${productId}/variants/${variantId}/images`,
    formData
  );
  return response.data;
};

export const organizeProductVariantImages = async (
  productId: number,
  variantId: number,
  payload: OrganizeVariantImagesPayload
) => {
  const response = await baseApi.patch<OrganizeVariantImagesResponse>(
    `/products/${productId}/variants/${variantId}/images`,
    payload
  );
  return response.data;
};

export const deleteProductVariantImage = async ({ productId, variantId, imageId }: DeleteVariantImageRequest) => {
  const response = await baseApi.delete<DeleteVariantImageResponse>(
    `/products/${productId}/variants/${variantId}/images/${imageId}`
  );
  return response.data;
};
