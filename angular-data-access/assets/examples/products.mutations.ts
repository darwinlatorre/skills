import { inject, Injectable } from '@angular/core';
import { mutationOptions, QueryClient } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';

import type { Product } from '../interfaces/product.interface';
import { ProductsService } from '../services/products.service';
import { productKeys } from './products.keys';

type SaveProduct = {
  payload: Partial<Product>;
  files?: FileList;
} & ({ mode: 'create' } | { mode: 'update'; id: string });

@Injectable({ providedIn: 'root' })
export class ProductsMutations {
  private readonly service = inject(ProductsService);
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
    return this.client.invalidateQueries({ queryKey: productKeys.all });
  }
}
