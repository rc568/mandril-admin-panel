import { BaseBadge } from '@/components/common/base-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import type { SearchProductVariant } from '@/modules/products/interfaces/api/get-search-product-variants.interface';

interface Props {
  variants: SearchProductVariant[];
  isLoading: boolean;
  isError: boolean;
  onSelect: (variant: SearchProductVariant) => void;
  isDisabled?: (variant: SearchProductVariant) => boolean;
  getActionLabel?: (variant: SearchProductVariant) => string;
  getStockText?: (variant: SearchProductVariant) => string;
  getPriceText?: (variant: SearchProductVariant) => string;
  loadingMessage?: string;
  errorMessage?: string;
  emptyMessage?: string;
  className?: string;
}

export const ProductVariantSearchResults = ({
  variants,
  isLoading,
  isError,
  onSelect,
  isDisabled,
  getActionLabel,
  getStockText = (variant) => `${variant.code} · Stock disponible: ${variant.availableQuantity}`,
  getPriceText,
  loadingMessage = 'Buscando productos...',
  errorMessage = 'No se pudieron buscar productos.',
  emptyMessage = 'No se encontraron productos.',
  className
}: Props) => (
  <div
    className={cn(
      'absolute left-0 right-0 top-full z-50 max-h-72 overflow-y-auto rounded-md border bg-background shadow-lg',
      className
    )}
  >
    {isLoading ? (
      <p className="p-3 text-sm text-muted-foreground">{loadingMessage}</p>
    ) : isError ? (
      <p className="p-3 text-sm text-destructive">{errorMessage}</p>
    ) : variants.length === 0 ? (
      <p className="p-3 text-sm text-muted-foreground">{emptyMessage}</p>
    ) : (
      <ul className="divide-y">
        {variants.map((variant) => {
          const disabled = isDisabled?.(variant) ?? false;
          return (
            <li
              key={variant.variantId}
              className={cn('p-3 transition-colors hover:bg-accent', { 'opacity-50': disabled })}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{variant.name}</span>
                    {variant.variantAttributes.map((attribute) => (
                      <BaseBadge
                        key={`${attribute.attributeId}-${attribute.valueId}`}
                        label={`${attribute.attribute}: ${attribute.value}`}
                        variant="variantAttribute"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{getStockText(variant)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {getPriceText && <span className="text-sm font-medium">{getPriceText(variant)}</span>}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={disabled}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onSelect(variant)}
                  >
                    <Plus className="size-4" />
                    {getActionLabel?.(variant) ?? 'Agregar'}
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);
