import { z } from '../../../lib/zod';
import { smallIntPositive } from '../../../lib/zod/zod-helpers';
import { messages } from '../constants/products.messages';

const productAttributeSchema = z.array(
  z.object({
    attributeId: smallIntPositive()
  })
);

const variantAttributeValueMapSchema = z.array(
  z.object({
    attributeId: smallIntPositive(),
    valueId: smallIntPositive()
  })
);

const measurementSchema = z.number().positive().max(9_999_999_999.99).multipleOf(0.01).nullish();
const offerPriceSchema = z.number().min(0.000001).max(999_999.999999).multipleOf(0.000001).nullish();

interface VariantOfferValues {
  price: number;
  offerPrice?: number | null;
  offerStartsAt?: string | null;
  offerEndsAt?: string | null;
}

const getVariantOfferError = ({
  price,
  offerPrice,
  offerStartsAt,
  offerEndsAt
}: VariantOfferValues): [string, string] | undefined => {
  const offerValues = [offerPrice, offerStartsAt, offerEndsAt];

  if (offerValues.every((field) => field === undefined || field === null)) return;
  if (offerPrice == null) {
    return [messages.VALIDATION.INCOMPLETE_PRICE_OFFER, 'offerPrice'];
  }
  if (offerStartsAt == null) {
    return [messages.VALIDATION.INCOMPLETE_START_DATE_OFFER, 'offerStartsAt'];
  }
  if (offerEndsAt == null) {
    return [messages.VALIDATION.INCOMPLETE_END_DATE_OFFER, 'offerEndsAt'];
  }

  if (offerPrice >= price) return [messages.VALIDATION.INVALID_OFFER_PRICE, 'offerPrice'];
  if (new Date(offerEndsAt).getTime() <= new Date(offerStartsAt).getTime()) {
    return [messages.VALIDATION.INVALID_OFFER_DATES, 'offerStartsAt'];
  }
};

export const productVariantSchema = z.object({
  price: z.number().positive(),
  purchasePrice: z.number().positive(),
  warrantyMonths: z.number().int().positive().max(2_147_483_647).nullish(),
  lengthCm: measurementSchema,
  widthCm: measurementSchema,
  heightCm: measurementSchema,
  weightGrams: measurementSchema,
  packageLengthCm: measurementSchema,
  packageWidthCm: measurementSchema,
  packageHeightCm: measurementSchema,
  stockAlertThreshold: z.number().int().min(0).max(2_147_483_647).nullish(),
  offerPrice: offerPriceSchema,
  offerStartsAt: z.iso.datetime({ offset: true }).nullish(),
  offerEndsAt: z.iso.datetime({ offset: true }).nullish(),
  isActive: z.boolean().optional(),
  attributes: variantAttributeValueMapSchema.optional()
});

export const baseProductSchema = z.object({
  name: z.string().min(3).max(255),
  slug: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[0-9a-z-]+$/, messages.VALIDATION.SLUG_FORMAT),
  description: z.string().optional(),
  categoryId: smallIntPositive(),
  catalogId: smallIntPositive(),
  isActive: z.boolean().optional(),
  attributesId: productAttributeSchema.optional()
});

export const createProductSchema = baseProductSchema
  .extend({
    variants: z.array(productVariantSchema).nonempty()
  })
  .check(({ value, issues }) => {
    value.variants.forEach((variant, index) => {
      const array = getVariantOfferError(variant);
      if (array) {
        issues.push({ code: 'custom', input: variant, message: array[0], path: ['variants', index, array[1]] });
      }
    });

    const productAttributeIds = (value.attributesId ?? []).map(({ attributeId }) => attributeId);
    const uniqueProductAttributeIds = new Set(productAttributeIds);

    if (uniqueProductAttributeIds.size !== productAttributeIds.length) {
      issues.push({
        code: 'custom',
        input: value,
        message: messages.VALIDATION.DUPLICATE_PRODUCT_ATTRIBUTES,
        path: ['attributesId']
      });
    }

    if (productAttributeIds.length === 0) {
      if (value.variants.length > 1 || value.variants.some((variant) => (variant.attributes?.length ?? 0) > 0)) {
        issues.push({
          code: 'custom',
          input: value,
          message: messages.VALIDATION.ATTRIBUTES_REQUIRED_FOR_MULTIPLE_VARIANTS,
          path: ['attributesId']
        });
      }
      return;
    }

    if (value.variants.length === 1) {
      issues.push({
        code: 'custom',
        input: value,
        message: messages.VALIDATION.MINIMUM_VARIANTS_WITH_ATTRIBUTES,
        path: ['attributesId']
      });
    }

    const variantCombinations = new Set<string>();

    value.variants.forEach((variant) => {
      const variantAttributes = variant.attributes ?? [];
      const variantAttributeIds = variantAttributes.map(({ attributeId }) => attributeId);
      const uniqueVariantAttributeIds = new Set(variantAttributeIds);
      const hasExpectedAttributes =
        variantAttributeIds.length === productAttributeIds.length &&
        uniqueVariantAttributeIds.size === variantAttributeIds.length &&
        productAttributeIds.every((attributeId) => uniqueVariantAttributeIds.has(attributeId));

      if (!hasExpectedAttributes) {
        issues.push({
          code: 'custom',
          input: value,
          message: messages.VALIDATION.ALL_VARIANT_ATTRIBUTES_REQUIRED,
          path: ['attributesId']
        });
        return;
      }

      const combination = variantAttributes
        .map(({ attributeId, valueId }) => `${attributeId}:${valueId}`)
        .sort()
        .join('|');

      if (variantCombinations.has(combination)) {
        issues.push({
          code: 'custom',
          input: value,
          message: messages.VALIDATION.DUPLICATE_VARIANT_COMBINATION,
          path: ['attributesId']
        });
      }

      variantCombinations.add(combination);
    });
  });

export const editProductSchema = baseProductSchema
  .extend({
    variants: z
      .array(
        productVariantSchema.extend({
          variantId: smallIntPositive().optional(),
          isActive: z.boolean()
        })
      )
      .optional()
  })
  .partial()
  .check((ctx) => {
    ctx.value.variants?.forEach((variant, index) => {
      const array = getVariantOfferError(variant);
      if (array) {
        ctx.issues.push({ code: 'custom', input: variant, message: array[0], path: ['variants', index, array[1]] });
      }
    });

    const productAttributeIds = ctx.value.attributesId?.map((attribute) => attribute.attributeId) ?? [];

    if (new Set(productAttributeIds).size !== productAttributeIds.length) {
      ctx.issues.push({
        code: 'custom',
        input: ctx.value,
        message: messages.VALIDATION.DUPLICATE_PRODUCT_ATTRIBUTES,
        path: ['attributesId']
      });
    }

    if (ctx.value.variants && ctx.value.variants.length > 0) {
      const uniqueVariants = new Set<number>();

      for (const variant of ctx.value.variants) {
        if (variant.variantId !== undefined) {
          uniqueVariants.add(variant.variantId);
        }
        if (variant.attributes) {
          const uniqueAttribues = new Set(variant.attributes.map((attr) => attr.attributeId));

          if (variant.attributes.length !== uniqueAttribues.size) {
            ctx.issues.push({
              code: 'custom',
              input: ctx.value,
              message: messages.VALIDATION.INCONSISTENT_VARIANT_ATTRIBUTES,
              path: ['variants', 'attributes']
            });
          }
        }
      }

      const existingVariantsSize = ctx.value.variants.filter((v) => v.variantId !== undefined).length;

      if (existingVariantsSize !== uniqueVariants.size) {
        ctx.issues.push({
          code: 'custom',
          input: ctx.value,
          message: messages.VALIDATION.DUPLICATE_VARIANTS,
          path: ['variants']
        });
      }

      if (productAttributeIds.length === 0) {
        if (
          ctx.value.variants.length > 1 ||
          ctx.value.variants.some((variant) => (variant.attributes?.length ?? 0) > 0)
        ) {
          ctx.issues.push({
            code: 'custom',
            input: ctx.value,
            message: messages.VALIDATION.ATTRIBUTES_REQUIRED_FOR_MULTIPLE_VARIANTS,
            path: ['attributesId']
          });
        }
        return;
      }

      if (ctx.value.variants.length === 1) {
        ctx.issues.push({
          code: 'custom',
          input: ctx.value,
          message: messages.VALIDATION.MINIMUM_VARIANTS_WITH_ATTRIBUTES,
          path: ['attributesId']
        });
      }

      const variantCombinations = new Set<string>();

      ctx.value.variants.forEach((variant) => {
        const variantAttributes = variant.attributes ?? [];
        const variantAttributeIds = variantAttributes.map(({ attributeId }) => attributeId);
        const uniqueVariantAttributeIds = new Set(variantAttributeIds);
        const hasExpectedAttributes =
          variantAttributeIds.length === productAttributeIds.length &&
          uniqueVariantAttributeIds.size === variantAttributeIds.length &&
          productAttributeIds.every((attributeId) => uniqueVariantAttributeIds.has(attributeId));

        if (!hasExpectedAttributes) {
          ctx.issues.push({
            code: 'custom',
            input: ctx.value,
            message: messages.VALIDATION.ALL_VARIANT_ATTRIBUTES_REQUIRED,
            path: ['attributesId']
          });
          return;
        }

        const combination = variantAttributes
          .map(({ attributeId, valueId }) => `${attributeId}:${valueId}`)
          .sort()
          .join('|');

        if (variantCombinations.has(combination)) {
          ctx.issues.push({
            code: 'custom',
            input: ctx.value,
            message: messages.VALIDATION.DUPLICATE_VARIANT_COMBINATION,
            path: ['attributesId']
          });
        }

        variantCombinations.add(combination);
      });
    }
  });
