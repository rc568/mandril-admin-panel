import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageIcon, Loader2, Save, Upload } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';
import { PRODUCT_IMAGE_LIMITS } from '../../constants/product.constants';
import { useProductVariantImages } from '../../hooks/use-product-variant-images';
import type { Image } from '../../interfaces/api';
import { ProductVariantImageCard } from './product-variant-image-card';

interface Props {
  images: Image[];
  productId?: number;
  variantId?: number;
  variantCode?: string;
  variantIndex: number;
}

const getEmptyStateMessage = (productId?: number, variantId?: number) => {
  if (productId === undefined) return 'Guarda el producto para gestionar las imágenes de esta variante.';
  if (variantId === undefined) return 'Guarda los cambios para habilitar la carga de imágenes.';
  return 'Esta variante todavía no tiene imágenes.';
};

export const ProductVariantImagesPanel = ({ images, productId, variantId, variantCode, variantIndex }: Props) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const variantLabel = variantCode ?? `Variante ${variantIndex + 1}`;
  const {
    canManageImages,
    canDeleteImages,
    displayedImages,
    displayedPrimaryImageId,
    hasReachedImageLimit,
    hasUnsavedChanges,
    isMutationPending,
    isUploading,
    isSaving,
    isDeleting,
    uploadHelpText,
    moveImage,
    setPrimaryImage,
    uploadImage,
    saveChanges,
    discardChanges,
    removeImage
  } = useProductVariantImages({ images, productId, variantId });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0] ?? null;
    input.value = '';
    uploadImage(file);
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
          {canManageImages && (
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
                disabled={isMutationPending || hasReachedImageLimit || hasUnsavedChanges}
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="size-4" aria-hidden="true" />
                )}
                {isUploading ? 'Subiendo...' : 'Agregar imagen'}
              </Button>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-6">
        {canManageImages && <p className="mb-4 text-xs text-muted-foreground">{uploadHelpText}</p>}
        {displayedImages.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {displayedImages.map((image, index) => (
                <ProductVariantImageCard
                  key={image.id}
                  image={image}
                  variantLabel={variantLabel}
                  index={index}
                  imageCount={displayedImages.length}
                  isPrimary={image.id === displayedPrimaryImageId}
                  canManage={canManageImages}
                  canDelete={canDeleteImages}
                  isPending={isMutationPending}
                  isDeleting={isDeleting}
                  onMove={moveImage}
                  onMakePrimary={setPrimaryImage}
                  onDelete={removeImage}
                />
              ))}
            </div>
            {hasUnsavedChanges && (
              <div className="mt-4 flex flex-col gap-3 rounded-lg bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Hay cambios pendientes en el orden o en la imagen principal.
                </p>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" disabled={isMutationPending} onClick={discardChanges}>
                    Descartar
                  </Button>
                  <Button type="button" disabled={isMutationPending} onClick={saveChanges}>
                    {isSaving ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="size-4" aria-hidden="true" />
                    )}
                    {isSaving ? 'Guardando cambios...' : 'Guardar cambios'}
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/20 px-4 py-6 text-center">
            <ImageIcon className="size-8 text-muted-foreground/50" aria-hidden="true" />
            <p className="text-sm font-medium">{getEmptyStateMessage(productId, variantId)}</p>
            <p className="text-xs text-muted-foreground">
              Las imágenes se administran por separado para cada variante.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
