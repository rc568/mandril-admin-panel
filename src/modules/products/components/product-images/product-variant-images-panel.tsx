import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dot, ImageIcon, Star } from 'lucide-react';
import type { Image } from '../../interfaces/api';

interface Props {
  images: Image[];
  variantId?: number;
  variantCode?: string;
  variantIndex: number;
}

export const ProductVariantImagesPanel = ({ images, variantId, variantCode, variantIndex }: Props) => {
  const variantLabel = variantCode ?? `Variante ${variantIndex + 1}`;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base">Imágenes</CardTitle>
          <Dot className="size-4" />
          <span className="font-semibold">{variantLabel}</span>
        </div>
        <Badge variant="secondary">
          {images.length} {images.length === 1 ? 'imagen' : 'imágenes'}
        </Badge>
      </CardHeader>

      <CardContent className="px-6">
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
            <p className="text-sm font-medium">
              {variantId === undefined
                ? 'Guarda el producto para gestionar las imágenes de esta variante.'
                : 'Esta variante todavía no tiene imágenes.'}
            </p>
            <p className="text-xs text-muted-foreground">
              Las imágenes se administran por separado para cada variante.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
