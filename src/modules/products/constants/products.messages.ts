export const messages = {
  PRODUCT_CREATED: 'Producto creado exitosamente.',
  PRODUCT_UPDATED: 'Producto actualizado exitosamente.',
  VARIANT_IMAGE_UPLOADED: 'Imagen de la variante subida exitosamente.',
  VARIANT_IMAGE_DELETED: 'Imagen de la variante eliminada exitosamente.',
  VARIANT_IMAGES_ORGANIZED: 'Imágenes de la variante actualizadas exitosamente.',
  VARIANT_IMAGE_INVALID_FORMAT: 'Formato no válido. Selecciona una imagen JPEG, PNG o WebP.',
  VARIANT_IMAGE_TOO_LARGE: 'La imagen supera el tamaño máximo permitido de 5 MB.',
  VARIANT_IMAGE_LIMIT_REACHED: 'Esta variante ya alcanzó el máximo de imágenes permitido.',
  PRODUCT_NOT_MODIFIED: 'No se han realizado modificaciones en el producto.',
  VALIDATION: {
    SLUG_FORMAT: 'El slug solo puede contener letras minúsculas, números y guiones.',
    DUPLICATE_PRODUCT_ATTRIBUTES: 'No puedes repetir atributos del producto.',
    ATTRIBUTES_REQUIRED_FOR_MULTIPLE_VARIANTS: 'Selecciona atributos para registrar más de una variante.',
    MINIMUM_VARIANTS_WITH_ATTRIBUTES: 'Un producto con atributos debe tener al menos dos variantes.',
    ALL_VARIANT_ATTRIBUTES_REQUIRED: 'Completa un valor para cada atributo seleccionado en todas las variantes.',
    DUPLICATE_VARIANT_COMBINATION: 'No puedes crear dos variantes con la misma combinación de atributos.',
    INCONSISTENT_VARIANT_ATTRIBUTES: 'Los atributos de la variante no son consistentes o están duplicados.',
    DUPLICATE_VARIANTS: 'Existen variantes duplicadas en la petición.',
    INCOMPLETE_PRICE_OFFER: 'Completa el precio de oferta.',
    INCOMPLETE_START_DATE_OFFER: 'Completa la fecha de inicio de la oferta.',
    INCOMPLETE_END_DATE_OFFER: 'Completa la fecha de fin de la oferta.',
    INVALID_OFFER_PRICE: 'El precio de oferta debe ser menor que el precio de venta.',
    INVALID_OFFER_DATES: 'La fecha de fin de la oferta debe ser posterior a la fecha de inicio.'
  }
} as const;
