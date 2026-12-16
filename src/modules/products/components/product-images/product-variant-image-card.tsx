import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import type { Image } from '../../interfaces/api';

interface Props {
  image: Image;
  variantLabel: string;
  index: number;
  imageCount: number;
  isPrimary: boolean;
  canManage: boolean;
  isPending: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onMakePrimary: (imageId: string) => void;
}

export const ProductVariantImageCard = ({
  image,
  variantLabel,
  index,
  imageCount,
  isPrimary,
  canManage,
  isPending,
  onMove,
  onMakePrimary
}: Props) => {
  return (
    <figure className="overflow-hidden rounded-lg border bg-card shadow-sm">
      <div className="relative aspect-square bg-muted/30 p-3">
        <img
          src={image.imageUrl}
          alt={`${variantLabel} · imagen ${index + 1}`}
          loading="lazy"
          className="size-full object-contain"
        />
        {isPrimary && (
          <Badge className="absolute left-2 top-2 gap-1">
            <Star className="size-3" aria-hidden="true" />
            Principal
          </Badge>
        )}
      </div>

      <figcaption className="flex items-center justify-between border-t px-3 py-2 text-sm text-muted-foreground">
        <p className="font-medium">Imagen {index + 1}</p>
        {canManage && (
          <span className="flex items-center gap-1">
            {imageCount > 1 && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Mover imagen ${index + 1} a la izquierda`}
                  disabled={index === 0 || isPending}
                  onClick={() => onMove(index, -1)}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={`Mover imagen ${index + 1} a la derecha`}
                  disabled={index === imageCount - 1 || isPending}
                  onClick={() => onMove(index, 1)}
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </>
            )}
            <Button
              type="button"
              variant={isPrimary ? 'secondary' : 'ghost'}
              size="icon"
              className="size-7"
              aria-label={isPrimary ? `Imagen ${index + 1} es la principal` : `Hacer principal la imagen ${index + 1}`}
              disabled={isPrimary || isPending}
              onClick={() => onMakePrimary(image.id)}
            >
              <Star className={`size-4 ${isPrimary ? 'fill-current' : ''}`} aria-hidden="true" />
            </Button>
          </span>
        )}
      </figcaption>
    </figure>
  );
};
