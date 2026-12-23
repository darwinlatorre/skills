// Example: route-driven detail query and local create mode.
// See references/server-state-with-tanstack-query.md.

import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query';
import { map } from 'rxjs';

import { ProductsQueries } from '../../../products/data-access/products.queries';
import type { Product } from '../../../products/models/product.interface';
import { ProductDetails } from './product-details/product-details';

@Component({
  selector: 'app-product-admin-page',
  imports: [ProductDetails],
  templateUrl: './product-admin-page.html',
})
export class ProductAdminPage {
  private readonly route = inject(ActivatedRoute);
  private readonly queries = inject(ProductsQueries);

  readonly productId = toSignal(this.route.paramMap.pipe(map((params) => params.get('id'))), {
    initialValue: null,
  });
  readonly isNew = computed(() => this.productId() === 'new');
  readonly productQuery = injectQuery(() =>
    this.queries.detail('id', this.isNew() ? null : this.productId()),
  );

  readonly draft: Omit<Product, 'user'> = {
    id: 'new', title: '', description: '', slug: '', price: 0, stock: 0,
    sizes: [], images: [], tags: [], gender: 'men',
  };
}
