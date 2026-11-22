import type { Product } from '../interfaces/product.interface';

// Example write allowlist. Confirm required fields against the actual POST contract.
export type CreateProductDto = Pick<
  Product,
  'title' | 'description' | 'slug' | 'price' | 'stock' | 'sizes' | 'gender' | 'tags'
> & { images?: string[] };
