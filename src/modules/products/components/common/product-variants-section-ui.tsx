import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus } from 'lucide-react';
import type { ProductVariantSummary } from '../../context/product-edit-context';
import { ProductVariantImagesPanel } from '../product-images/product-variant-images-panel';

interface Props {
  attributesSelectedCount: number;
  variantsField: { id: string; variantId?: number }[];
  onAppend: () => void;
  onRemove: (id: number) => void;
  productId?: number;
  productVariants?: ProductVariantSummary[];
  VariantCard: React.ComponentType<{
    id: string;
    index: number;
    variantId?: number;
    onDelete: (id: number) => void;
  }>;
}

export const ProductVariantsSectionUI = ({
  attributesSelectedCount,
  variantsField,
  onAppend,
  onRemove,
  productId,
  productVariants,
  VariantCard
}: Props) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between">
        <h2 className="text-xl font-semibold">Variantes del producto</h2>
        <Button type="button" disabled={attributesSelectedCount <= 0} onClick={onAppend}>
          <Plus />
          Agregar Variante
        </Button>
      </div>

      <Tabs defaultValue={variantsField[0].variantId?.toString() ?? '0'} orientation="horizontal">
        <TabsList
          className="mb-4 h-auto! min-h-0 w-full flex-nowrap items-stretch justify-start gap-3 overflow-x-auto overflow-y-hidden bg-transparent pb-2"
          variant="default"
        >
          {variantsField.map((variant, index) => {
            const variantMatch = productVariants?.find((pv) => pv.variantId === variant.variantId);

            return (
              <TabsTrigger
                value={variant.variantId?.toString() ?? index.toString()}
                key={variant.id}
                className="h-auto! min-w-52 flex-none justify-start p-0 data-[state=active]:border-primary/60 data-[state=active]:bg-primary/5 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:min-w-56"
              >
                <div className="flex min-h-20 w-full items-center gap-3 px-4 py-3 text-left shadow-sm transition-all hover:border-primary/40 hover:bg-muted/40">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="mt-1 block truncate text-sm font-semibold">
                      {variantMatch?.variantAttributes.length
                        ? variantMatch.variantAttributes.map((attribute) => attribute.value).join(' · ')
                        : 'Sin atributos'}
                    </p>
                    <p className="block truncate text-xs text-muted-foreground">
                      {variantMatch?.code ?? `Variante ${index + 1}`}
                    </p>
                    <p className="shrink-0 rounded-full text-xs text-muted-foreground">
                      {variantMatch?.availableQuantity ?? 0} en stock
                    </p>
                  </div>
                </div>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {variantsField.map((variant, index) => {
          const variantMatch = productVariants?.find((pv) => pv.variantId === variant.variantId);

          return (
            <TabsContent
              key={variant.id}
              value={variant.variantId?.toString() ?? index.toString()}
              forceMount
              className="space-y-6 data-[state=inactive]:hidden"
            >
              <VariantCard id={variant.id} index={index} variantId={variant.variantId} onDelete={onRemove} />
              <ProductVariantImagesPanel
                images={variantMatch?.images ?? []}
                productId={productId}
                variantId={variant.variantId}
                variantCode={variantMatch?.code}
                variantIndex={index}
              />
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};
