import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProductMutation } from '@/hooks/query';
import { notifyToast } from '@/lib/toast/toast-adapter';
import { ImageIcon, Loader2, Star, Upload } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';
import { PRODUCT_IMAGE_LIMITS } from '../../constants/product.constants';
import { messages } from '../../constants/products.messages';
import type { Image } from '../../interfaces/api';

interface Props {
  images: Image[];
  productId?: number;
  variantId?: number;
  variantCode?: string;
  variantIndex: number;
}

export const ProductVariantImagesPanel = ({ images, productId, variantId, variantCode, variantIndex }: Props) => {
  const variantLabel = variantCode ?? `Variante ${variantIndex + 1}`;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadVariantImage } = useProductMutation();
  const canUpload = productId !== undefined && variantId !== undefined;
  const hasReachedImageLimit = images.length >= PRODUCT_IMAGE_LIMITS.maxImages;
  const getEmptyStateMessage = () => {
    if (productId === undefined) return 'Guarda el producto para gestionar las imágenes de esta variante.';
    if (variantId === undefined) return 'Guarda los cambios para habilitar la carga de imágenes.';
    return 'Esta variante todavía no tiene imágenes.';
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';

    if (!file || productId === undefined || variantId === undefined) return;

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

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 border-b sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base">Imágenes</CardTitle>
          <span className="text-muted-foreground" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold">{variantLabel}</span>
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <Badge variant="secondary">
            {images.length} {images.length === 1 ? 'imagen' : 'imágenes'}
          </Badge>
          {canUpload && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept={PRODUCT_IMAGE_LIMITS.acceptedMimeTypes.join(',')}
                className="hidden"
                onChange={handleFileChange}
                aria-label={`Seleccionar imagen para ${variantLabel}`}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploadVariantImage.isPending || hasReachedImageLimit}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadVariantImage.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="size-4" aria-hidden="true" />
                )}
                {uploadVariantImage.isPending ? 'Subiendo...' : 'Agregar imagen'}
              </Button>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-6">
        {canUpload && (
          <p className="mb-4 text-xs text-muted-foreground">
            {hasReachedImageLimit
              ? messages.VARIANT_IMAGE_LIMIT_REACHED
              : `${PRODUCT_IMAGE_LIMITS.acceptedFormatsLabel} · hasta ${PRODUCT_IMAGE_LIMITS.maxFileSize / (1024 * 1024)} MB por imagen · máximo ${PRODUCT_IMAGE_LIMITS.maxImages} por variante`}
          </p>
        )}
        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {images.map((image, imageIndex) => (
              <figure key={image.id} className="overflow-hidden rounded-lg border bg-card shadow-sm">
                <div className="relative aspect-square bg-muted/30 p-3">
                  <img
                    src={image.imageUrl}
                    alt={`${variantLabel} · imagen ${image.position}`}
                    loading="lazy"
                    className="size-full object-contain"
                  />
                  {image.isPrimary && (
                    <Badge className="absolute left-2 top-2 gap-1">
                      <Star className="size-3" aria-hidden="true" />
                      Principal
                    </Badge>
                  )}
                </div>
                <figcaption className="border-t px-3 py-2 text-sm text-muted-foreground">
                  Imagen {image.position || imageIndex + 1}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/20 px-4 py-6 text-center">
            <ImageIcon className="size-8 text-muted-foreground/50" aria-hidden="true" />
            <p className="text-sm font-medium">{getEmptyStateMessage()}</p>
            <p className="text-xs text-muted-foreground">
              Las imágenes se administran por separado para cada variante.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
