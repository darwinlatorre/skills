import { inject, Injectable } from '@angular/core';
import { queryOptions, skipToken } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';

import type { ProductListOptions } from '../models/product-list-options.interface';
import { normalizeProductListOptions, ProductsApiService } from './products-api.service';
import { productsQueryKeys } from './products-query-keys';

@Injectable({ providedIn: 'root' })
export class ProductsQueries {
  private readonly service = inject(ProductsApiService);

  list(options: ProductListOptions = {}) {
    const params = normalizeProductListOptions(options);
    return queryOptions({
      queryKey: productsQueryKeys.list(params),
      queryFn: () => firstValueFrom(this.service.getProducts(params)),
    });
  }

  detail(kind: 'id' | 'slug', value: string | null) {
    return queryOptions({
      queryKey: productsQueryKeys.detail(kind, value ?? ''),
      queryFn: value
        ? () => firstValueFrom(kind === 'id'
            ? this.service.getProductById(value)
            : this.service.getProductBySlug(value))
        : skipToken,
    });
  }
}
