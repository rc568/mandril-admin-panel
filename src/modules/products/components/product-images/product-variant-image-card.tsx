import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ArrowLeft, ArrowRight, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Image } from '../../interfaces/api';

interface Props {
  image: Image;
  variantLabel: string;
  index: number;
  imageCount: number;
  isPrimary: boolean;
  canManage: boolean;
  canDelete: boolean;
  isPending: boolean;
  isDeleting: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onMakePrimary: (imageId: string) => void;
  onDelete: (imageId: string) => Promise<void>;
}

export const ProductVariantImageCard = ({
  image,
  variantLabel,
  index,
  imageCount,
  isPrimary,
  canManage,
  canDelete,
  isPending,
  isDeleting,
  onMove,
  onMakePrimary,
  onDelete
}: Props) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const confirmDelete = async () => {
    try {
      await onDelete(image.id);
      setIsDeleteDialogOpen(false);
    } catch {
      // The shared mutation handler already displays the API error.
    }
  };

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
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-destructive hover:text-destructive"
              aria-label={`Eliminar imagen ${index + 1}`}
              disabled={!canDelete || isPending}
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
            <Dialog
              open={isDeleteDialogOpen}
              onOpenChange={(open) => {
                if (!isDeleting) setIsDeleteDialogOpen(open);
              }}
            >
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>¿Eliminar esta imagen?</DialogTitle>
                  <DialogDescription>
                    La imagen se eliminará permanentemente. Si era la principal, otra imagen restante será promovida
                    automáticamente.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isDeleting}
                    onClick={() => setIsDeleteDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="button" variant="destructive" disabled={isDeleting} onClick={confirmDelete}>
                    {isDeleting ? 'Eliminando...' : 'Eliminar imagen'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </span>
        )}
      </figcaption>
    </figure>
  );
};
