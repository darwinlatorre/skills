import { inject, Injectable } from '@angular/core';
import { queryOptions, skipToken } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';

import type { ProductListOptions } from '../interfaces/product.interface';
import { normalizeProductListOptions, ProductsService } from '../services/products.service';
import { productKeys } from './products.keys';

@Injectable({ providedIn: 'root' })
export class ProductsQueries {
  private readonly service = inject(ProductsService);

  list(options: ProductListOptions = {}) {
    const params = normalizeProductListOptions(options);
    return queryOptions({
      queryKey: productKeys.list(params),
      queryFn: () => firstValueFrom(this.service.getProducts(params)),
    });
  }

  detail(kind: 'id' | 'slug', value: string | null) {
    return queryOptions({
      queryKey: productKeys.detail(kind, value ?? ''),
      queryFn: value
        ? () => firstValueFrom(kind === 'id'
            ? this.service.getProductById(value)
            : this.service.getProductBySlug(value))
        : skipToken,
    });
  }
}
