import { useProductMutation } from '@/hooks/query';
import { productKeys } from '@/hooks/query/product/products.keys';
import { queryClient } from '@/lib/tanstack-query/query-client';
import { notifyToast } from '@/lib/toast/toast-adapter';
import { useState } from 'react';
import { PRODUCT_IMAGE_LIMITS } from '../constants/product.constants';
import { messages } from '../constants/products.messages';
import type { Image } from '../interfaces/api';

interface Props {
  images: Image[];
  productId?: number;
  variantId?: number;
}

export const useProductVariantImages = ({ images, productId, variantId }: Props) => {
  const [draftImageIds, setDraftImageIds] = useState<string[] | null>(null);
  const [draftPrimaryImageId, setDraftPrimaryImageId] = useState<string | null>(null);
  const { uploadVariantImage, organizeVariantImages, deleteVariantImage } = useProductMutation();

  const canManageImages = productId !== undefined && variantId !== undefined;
  const hasReachedImageLimit = images.length >= PRODUCT_IMAGE_LIMITS.maxImages;
  const serverImageIds = images.map((image) => image.id);
  const serverPrimaryImageId = images.find((image) => image.isPrimary)?.id ?? null;

  const hasUnsavedOrder =
    draftImageIds !== null &&
    draftImageIds.length === serverImageIds.length &&
    draftImageIds.every((imageId) => serverImageIds.includes(imageId)) &&
    draftImageIds.some((imageId, index) => imageId !== serverImageIds[index]);
  const hasUnsavedPrimary =
    draftPrimaryImageId !== null &&
    serverImageIds.includes(draftPrimaryImageId) &&
    draftPrimaryImageId !== serverPrimaryImageId;
  const hasUnsavedChanges = hasUnsavedOrder || hasUnsavedPrimary;

  const displayedPrimaryImageId = hasUnsavedPrimary ? draftPrimaryImageId : serverPrimaryImageId;
  const displayedImageIds = hasUnsavedOrder && draftImageIds !== null ? draftImageIds : serverImageIds;

  const imageById = new Map(images.map((image) => [image.id, image]));
  const displayedImages = displayedImageIds
    .map((imageId) => imageById.get(imageId))
    .filter((image) => image !== undefined);

  const isMutationPending =
    uploadVariantImage.isPending || organizeVariantImages.isPending || deleteVariantImage.isPending;
  const canDeleteImages = canManageImages && !hasUnsavedChanges;

  const getUploadHelpText = () => {
    if (hasReachedImageLimit) return messages.VARIANT_IMAGE_LIMIT_REACHED;
    if (hasUnsavedChanges) return 'Guarda o descarta los cambios antes de agregar otra imagen.';
    return `${PRODUCT_IMAGE_LIMITS.acceptedFormatsLabel} · hasta ${PRODUCT_IMAGE_LIMITS.maxFileSize / (1024 * 1024)} MB por imagen · máximo ${PRODUCT_IMAGE_LIMITS.maxImages} imágenes por variante`;
  };

  const moveImage = (imageIndex: number, direction: -1 | 1) => {
    const targetIndex = imageIndex + direction;
    if (targetIndex < 0 || targetIndex >= displayedImages.length || isMutationPending) return;

    const nextImages = [...displayedImages];
    [nextImages[imageIndex], nextImages[targetIndex]] = [nextImages[targetIndex], nextImages[imageIndex]];
    setDraftImageIds(nextImages.map((image) => image.id));
  };

  const setPrimaryImage = (imageId: string) => {
    if (isMutationPending || !serverImageIds.includes(imageId)) return;
    setDraftPrimaryImageId(imageId);
  };

  const uploadImage = (file: File | null) => {
    if (!file || productId === undefined || variantId === undefined || hasUnsavedChanges) return;

    if (!PRODUCT_IMAGE_LIMITS.acceptedMimeTypes.some((mimeType) => mimeType === file.type)) {
      notifyToast.error(messages.VARIANT_IMAGE_INVALID_FORMAT);
      return;
    }

    if (file.size > PRODUCT_IMAGE_LIMITS.maxFileSize) {
      notifyToast.error(messages.VARIANT_IMAGE_TOO_LARGE);
      return;
    }

    if (hasReachedImageLimit) {
      notifyToast.error(messages.VARIANT_IMAGE_LIMIT_REACHED);
      return;
    }

    uploadVariantImage.mutate({ productId, variantId, file });
  };

  const saveChanges = () => {
    if (productId === undefined || variantId === undefined || !hasUnsavedChanges) return;

    const primaryImageId = displayedPrimaryImageId ?? displayedImageIds[0];
    if (!primaryImageId) return;

    organizeVariantImages.mutate(
      {
        productId,
        variantId,
        payload: {
          imageIds: displayedImageIds,
          primaryImageId
        }
      },
      {
        onError: () => {
          setDraftImageIds(null);
          setDraftPrimaryImageId(null);
        }
      }
    );
  };

  const removeImage = async (imageId: string) => {
    if (
      !canDeleteImages ||
      productId === undefined ||
      variantId === undefined ||
      isMutationPending ||
      !serverImageIds.includes(imageId)
    ) {
      return;
    }

    await deleteVariantImage.mutateAsync(
      { productId, variantId, imageId },
      { onError: () => queryClient.invalidateQueries({ queryKey: productKeys.details() }) }
    );
  };

  const discardChanges = () => {
    setDraftImageIds(null);
    setDraftPrimaryImageId(null);
  };

  return {
    canManageImages,
    canDeleteImages,
    displayedImages,
    displayedPrimaryImageId,
    hasReachedImageLimit,
    hasUnsavedChanges,
    isMutationPending,
    isUploading: uploadVariantImage.isPending,
    isSaving: organizeVariantImages.isPending,
    isDeleting: deleteVariantImage.isPending,
    uploadHelpText: getUploadHelpText(),
    moveImage,
    setPrimaryImage,
    uploadImage,
    saveChanges,
    discardChanges,
    removeImage
  };
};
