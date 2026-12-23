import { inject, Injectable } from '@angular/core';
import { mutationOptions, QueryClient } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';

import type { CreateProductDto } from '../dto/create-product.dto';
import type { UpdateProductDto } from '../dto/update-product.dto';
import { ProductsApiService } from './products-api.service';
import { productsQueryKeys } from './products-query-keys';

type SaveProduct = { files?: readonly File[] } & (
  | { mode: 'create'; payload: CreateProductDto }
  | { mode: 'update'; id: string; payload: UpdateProductDto }
);

@Injectable({ providedIn: 'root' })
export class ProductsMutations {
  private readonly service = inject(ProductsApiService);
  private readonly client = inject(QueryClient);

  save() {
    return mutationOptions({
      mutationFn: (input: SaveProduct) => firstValueFrom(input.mode === 'create'
        ? this.service.createProduct(input.payload, input.files)
        : this.service.updateProduct(input.id, input.payload, input.files)),
      onSuccess: () => this.invalidateProducts(),
    });
  }

  remove() {
    return mutationOptions({
      mutationFn: (id: string) => firstValueFrom(this.service.deleteProduct(id)),
      onSuccess: () => this.invalidateProducts(),
    });
  }

  private invalidateProducts() {
    return this.client.invalidateQueries({ queryKey: productsQueryKeys.all });
  }
}
