// Example: paginated server state in a container page.
// See references/server-state-with-tanstack-query.md.

import { Component, inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';

import { ProductCard } from '../../../products/components/product-card/product-card';
import { ProductsQueries } from '../../../products/data-access/products.queries';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { PaginationService } from '../../../shared/components/pagination/pagination.service';

@Component({
  selector: 'app-home-page',
  imports: [ProductCard, Pagination],
  templateUrl: './home-page.html',
})
export class HomePage {
  private readonly queries = inject(ProductsQueries);
  readonly paginationService = inject(PaginationService);
  readonly productsQuery = injectQuery(() => this.queries.list({
    limit: 9,
    offset: (this.paginationService.currentPage() - 1) * 9,
  }));
}
