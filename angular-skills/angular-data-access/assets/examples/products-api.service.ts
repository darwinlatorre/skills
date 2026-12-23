// Example: HTTP-only product service with an upload pipeline.
// See references/services-and-http.md

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, type Observable, of, switchMap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { CreateProductDto } from '../dto/create-product.dto';
import type { UpdateProductDto } from '../dto/update-product.dto';
import type { ProductListOptions } from '../models/product-list-options.interface';
import type { Product } from '../models/product.interface';
import type { ProductsResponse } from '../models/products-response.interface';

export function normalizeProductListOptions(
  { limit = 9, offset = 0, gender = '' }: ProductListOptions = {},
): Required<ProductListOptions> {
  return { limit, offset, gender };
}

@Injectable({ providedIn: 'root' })
export class ProductsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.baseUrl}/products`;
  private readonly uploadUrl = `${environment.baseUrl}/files/product`;

  getProducts(options: ProductListOptions = {}): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.apiUrl, {
      params: normalizeProductListOptions(options),
    });
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(this.productUrl(slug));
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(this.productUrl(id));
  }

  createProduct(dto: CreateProductDto, files: readonly File[] = []): Observable<Product> {
    return this.withUploadedImages(dto, files).pipe(
      switchMap((payload) => this.http.post<Product>(this.apiUrl, payload)),
    );
  }

  updateProduct(
    id: string,
    dto: UpdateProductDto,
    files: readonly File[] = [],
  ): Observable<Product> {
    // This example's PATCH replaces the image list when supplied. Require the caller
    // to specify which existing names to retain before uploading new files.
    if (files.length && dto.images === undefined) {
      return throwError(() => new Error('Specify the images to retain before uploading new files.'));
    }

    return this.withUploadedImages(dto, files).pipe(
      switchMap((payload) => this.http.patch<Product>(this.productUrl(id), payload)),
    );
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(this.productUrl(id));
  }

  private productUrl(segment: string): string {
    return `${this.apiUrl}/${encodeURIComponent(segment)}`;
  }

  private withUploadedImages<T extends { images?: string[] }>(
    dto: T,
    files: readonly File[],
  ): Observable<T> {
    if (!files.length) return of(dto);

    return forkJoin(files.map((file) => this.uploadImage(file))).pipe(
      map((names) => ({ ...dto, images: [...(dto.images ?? []), ...names] })),
    );
  }

  private uploadImage(imageFile: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', imageFile);

    return this.http
      .post<{ fileName: string }>(this.uploadUrl, formData)
      .pipe(map((response) => response.fileName));
  }
}
