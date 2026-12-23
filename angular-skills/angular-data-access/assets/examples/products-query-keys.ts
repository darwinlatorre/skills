import type { ProductListOptions } from '../models/product-list-options.interface';

export const productsQueryKeys = {
  all: ['products'] as const,
  lists: () => [...productsQueryKeys.all, 'list'] as const,
  list: (params: Required<ProductListOptions>) => [...productsQueryKeys.lists(), params] as const,
  detail: (kind: 'id' | 'slug', value: string) =>
    [...productsQueryKeys.all, 'detail', kind, value] as const,
};
