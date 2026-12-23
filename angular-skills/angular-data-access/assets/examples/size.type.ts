/** Listed at runtime by the form, so the type comes from the values. */
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;

export type Size = (typeof SIZES)[number];
