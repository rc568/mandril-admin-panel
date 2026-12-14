import { DatePickerField, InputField, SwitchField } from '@/components/common/form';
import { FormErrorMessage } from '@/components/common/form-error-message';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CURRENCY_SYMBOL } from '@/constants/unit';
import { formatCurrency, formatPercentage } from '@/lib/currency';
import { formatDateToInputValue, parseDateInputInBusinessTimeZone, toBusinessDateBoundaryIso } from '@/lib/date-utils';
import { productProfit } from '@/lib/pricing-calculations';
import { cn } from '@/lib/utils';
import type { GetAttributesApiResponse } from '@/services/attributes/interfaces/api';
import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller, type Path, type UseFormReturn } from 'react-hook-form';
import type { BaseProduct, VariantFieldError } from '../../interfaces/ui';
import { VariantAttributeField } from '../product-create/variant-attribute-field';

interface Props<T extends BaseProduct> {
  attributes: GetAttributesApiResponse;
  attributesField: { attributeId: number }[];
  form: UseFormReturn<T>;
  variantError?: VariantFieldError;
  index: number;
  code?: string;
  purchasePriceEditable: boolean;
  inventorySection: ReactNode;
  watchPrice: number;
  watchPurchasePrice: number;
  onDelete: (index: number) => void;
}

type OptionalVariantField =
  | 'warrantyMonths'
  | 'lengthCm'
  | 'widthCm'
  | 'heightCm'
  | 'weightGrams'
  | 'packageLengthCm'
  | 'packageWidthCm'
  | 'packageHeightCm'
  | 'stockAlertThreshold'
  | 'offerPrice'
  | 'offerStartsAt'
  | 'offerEndsAt';

export const ProductVariantCardUI = <T extends BaseProduct>({
  attributes,
  attributesField,
  form,
  variantError,
  index,
  code,
  purchasePriceEditable,
  inventorySection,
  watchPrice,
  watchPurchasePrice,
  onDelete
}: Props<T>) => {
  const { register, control } = form;

  const registerOptionalNumber = (name: Path<T>) =>
    register(name, {
      setValueAs: (value: string) => (value === '' ? null : Number(value))
    });

  const variantFieldError = (field: OptionalVariantField) => {
    const error = variantError?.[field];
    return error && typeof error === 'object' && 'message' in error ? String(error.message) : undefined;
  };

  const profit = productProfit(watchPrice, watchPurchasePrice);

  return (
    <Card>
      <CardHeader className="border-b gap-0">
        <CardTitle>
          <div className="flex justify-between items-center">
            {code ? <span>{code}</span> : <span>Variante {index + 1}</span>}
            <div className="flex justify-between items-center gap-4">
              {
                <Controller
                  control={control}
                  name={`variants.${index}.isActive` as Path<T>}
                  render={({ field }) => (
                    <SwitchField
                      label="Activo"
                      checked={Boolean(field.value)}
                      onCheckedChange={field.onChange}
                      name={field.name}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                  )}
                />
              }
              {index > 1 && attributesField.length >= 0 && (
                <Button
                  size={'icon'}
                  variant={'ghost'}
                  type="button"
                  onClick={() => onDelete(index)}
                  className={cn({ hidden: code })}
                >
                  <Trash2 className="size-5" />
                </Button>
              )}
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="price-inventory">
          <TabsList className="bg-transparent mb-4" variant={'line'}>
            <TabsTrigger value="price-inventory">Precio e inventario</TabsTrigger>
            <TabsTrigger value="warranty-measures">Garantía y medidas</TabsTrigger>
            <TabsTrigger value="attributes">Atributos</TabsTrigger>
          </TabsList>

          <TabsContent value="price-inventory" forceMount className="data-[state=inactive]:hidden">
            <div className="space-y-8">
              <div className="grid grid-cols-3 gap-x-4 gap-y-6">
                <div className="space-y-2">
                  <InputField
                    label={purchasePriceEditable ? 'Costo de referencia' : 'Costo de compra'}
                    type="number"
                    step="any"
                    startAdornment={CURRENCY_SYMBOL}
                    readOnly={!purchasePriceEditable}
                    {...register(`variants.${index}.purchasePrice` as Path<T>, { valueAsNumber: true })}
                    error={variantError?.purchasePrice && String(variantError.purchasePrice.message)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {purchasePriceEditable
                      ? 'Valor referencial; el costo promedio se actualizará al registrar compras.'
                      : 'El costo promedio se actualiza al registrar compras al proveedor.'}
                  </p>
                </div>

                <InputField
                  label="Precio de Venta"
                  type="number"
                  step="any"
                  startAdornment={CURRENCY_SYMBOL}
                  {...register(`variants.${index}.price` as Path<T>, { valueAsNumber: true })}
                  error={variantError?.price && String(variantError.price.message)}
                />

                <div>
                  <Label asChild className="text-sm font-medium text-foreground">
                    <span>Ganancia</span>
                  </Label>
                  <div>
                    <span className="text-lg font-bold">{formatPercentage(profit)}</span>
                    <span className="text-xs text-muted-foreground block">
                      {formatCurrency(watchPrice - watchPurchasePrice)} por unidad
                    </span>
                  </div>
                </div>
              </div>

              {/* <div className="space-y-2 min-h-36 row-start-2 col-span-full lg:col-start-3 lg:row-start-1 lg:col-span-2 lg:row-span-2">
                <span className="text-base font-medium text-foreground flex items-center gap-2">
                  Imágenes de productos
                  <Info className="h-3 w-3 text-muted-foreground" />
                </span>

                <div className="rounded-lg border-border bg-muted/30 h-full">
                  <div className="h-full rounded-lg border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center gap-2 hover:border-muted-foreground/50 hover:bg-green-100/60 transition-colors cursor-pointer">
                    <ImageIcon className="size-8 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground text-center">
                      <span className="text-foreground underline">Selecciona o arrastra las imágenes aquí</span>
                    </p>
                  </div>
                </div>
              </div> */}

              <div className="space-y-2">
                <h3 className="font-bold text-sm">Oferta del producto</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InputField
                    label="Precio de oferta"
                    type="number"
                    min={0.000001}
                    max={999_999.999999}
                    step="0.000001"
                    startAdornment={CURRENCY_SYMBOL}
                    {...registerOptionalNumber(`variants.${index}.offerPrice` as Path<T>)}
                    error={variantFieldError('offerPrice')}
                  />

                  <Controller
                    control={control}
                    name={`variants.${index}.offerStartsAt` as Path<T>}
                    render={({ field }) => (
                      <DatePickerField
                        label="Inicia"
                        value={parseDateInputInBusinessTimeZone(field.value as string | null | undefined)}
                        onChange={(date) =>
                          field.onChange(date ? toBusinessDateBoundaryIso(formatDateToInputValue(date), 'start') : null)
                        }
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        error={variantFieldError('offerStartsAt')}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name={`variants.${index}.offerEndsAt` as Path<T>}
                    render={({ field }) => (
                      <DatePickerField
                        label="Termina"
                        value={parseDateInputInBusinessTimeZone(field.value as string | null | undefined)}
                        onChange={(date) =>
                          field.onChange(date ? toBusinessDateBoundaryIso(formatDateToInputValue(date), 'end') : null)
                        }
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        error={variantFieldError('offerEndsAt')}
                      />
                    )}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-sm">Inventario</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {inventorySection}

                  <InputField
                    label="Alerta de stock bajo"
                    type="number"
                    min={0}
                    max={2_147_483_647}
                    step={1}
                    {...registerOptionalNumber(`variants.${index}.stockAlertThreshold` as Path<T>)}
                    error={variantFieldError('stockAlertThreshold')}
                    endAdornment="und"
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="warranty-measures" forceMount className="data-[state=inactive]:hidden">
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Garantía"
                  type="number"
                  min={1}
                  max={2_147_483_647}
                  step={1}
                  {...registerOptionalNumber(`variants.${index}.warrantyMonths` as Path<T>)}
                  error={variantFieldError('warrantyMonths')}
                  endAdornment="meses"
                />

                <InputField
                  label="Peso"
                  type="number"
                  min={0.01}
                  max={9_999_999_999.99}
                  step="0.01"
                  {...registerOptionalNumber(`variants.${index}.weightGrams` as Path<T>)}
                  error={variantFieldError('weightGrams')}
                  endAdornment="gr"
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-sm">Medidas del producto</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InputField
                    label="Largo"
                    type="number"
                    min={0.01}
                    max={9_999_999_999.99}
                    step="0.01"
                    {...registerOptionalNumber(`variants.${index}.lengthCm` as Path<T>)}
                    error={variantFieldError('lengthCm')}
                    endAdornment="cm"
                  />

                  <InputField
                    label="Ancho"
                    type="number"
                    min={0.01}
                    max={9_999_999_999.99}
                    step="0.01"
                    {...registerOptionalNumber(`variants.${index}.widthCm` as Path<T>)}
                    error={variantFieldError('widthCm')}
                    endAdornment="cm"
                  />

                  <InputField
                    label="Alto"
                    type="number"
                    min={0.01}
                    max={9_999_999_999.99}
                    step="0.01"
                    {...registerOptionalNumber(`variants.${index}.heightCm` as Path<T>)}
                    error={variantFieldError('heightCm')}
                    endAdornment="cm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-sm">Medidas del empaque</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InputField
                    label="Largo"
                    type="number"
                    min={0.01}
                    max={9_999_999_999.99}
                    step="0.01"
                    {...registerOptionalNumber(`variants.${index}.packageLengthCm` as Path<T>)}
                    error={variantFieldError('packageLengthCm')}
                    endAdornment="cm"
                  />

                  <InputField
                    label="Ancho"
                    type="number"
                    min={0.01}
                    max={9_999_999_999.99}
                    step="0.01"
                    {...registerOptionalNumber(`variants.${index}.packageWidthCm` as Path<T>)}
                    error={variantFieldError('packageWidthCm')}
                    endAdornment="cm"
                  />

                  <InputField
                    label="Alto"
                    type="number"
                    min={0.01}
                    max={9_999_999_999.99}
                    step="0.01"
                    {...registerOptionalNumber(`variants.${index}.packageHeightCm` as Path<T>)}
                    error={variantFieldError('packageHeightCm')}
                    endAdornment="cm"
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="attributes" forceMount className="data-[state=inactive]:hidden">
            <div className="col-span-4 row-start-4 flex flex-col gap-2">
              <span className="text-base font-medium text-foreground">Atributos</span>
              {attributesField.length > 0 ? (
                attributesField.map((attrField, indexField) => (
                  <div key={attrField.attributeId}>
                    {variantError?.attributes?.[indexField]?.attributeId && (
                      <FormErrorMessage text={variantError?.attributes?.[indexField]?.attributeId.message ?? ''} />
                    )}

                    <VariantAttributeField
                      form={form}
                      attributeId={attrField.attributeId}
                      attributeIndex={indexField}
                      attributeName={attributes.find((attr) => attr.id === attrField.attributeId)?.name}
                      variantIndex={index}
                    />
                    {variantError?.attributes?.[indexField]?.valueId && (
                      <FormErrorMessage text={variantError?.attributes?.[indexField]?.valueId.message ?? ''} />
                    )}
                  </div>
                ))
              ) : (
                <span className="text-xs text-muted-foreground">Sin atributos</span>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
