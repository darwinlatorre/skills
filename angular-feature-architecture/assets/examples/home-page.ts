// Example: paginated server state in a container page.
// See references/components-and-templates.md and references/signals-and-data-flow.md

import { Component, inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';

import { ProductCard } from '../../../products/components/product-card/product-card';
import { ProductsQueries } from '../../../products/queries/products.queries';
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
