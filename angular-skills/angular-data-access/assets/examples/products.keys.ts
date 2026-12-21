import type { ProductListOptions } from '../interfaces/product.interface';

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: Required<ProductListOptions>) => [...productKeys.lists(), params] as const,
  detail: (kind: 'id' | 'slug', value: string) =>
    [...productKeys.all, 'detail', kind, value] as const,
};
