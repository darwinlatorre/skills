// Example: HTTP-only product service with an upload pipeline.
// See references/services-and-http.md

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, type Observable, of, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Product, ProductListOptions, ProductsResponse } from '../interfaces/product.interface';

const baseUrl = environment.baseUrl;

export function normalizeProductListOptions(
  { limit = 9, offset = 0, gender = '' }: ProductListOptions = {},
): Required<ProductListOptions> {
  return { limit, offset, gender };
}

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);

  getProducts(options: ProductListOptions = {}): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${baseUrl}/products`, {
      params: normalizeProductListOptions(options),
    });
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`${baseUrl}/products/${encodeURIComponent(slug)}`);
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${baseUrl}/products/${encodeURIComponent(id)}`);
  }

  createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map((imageNames) => ({ ...productLike, images: [...currentImages, ...imageNames] })),
      switchMap((payload) => this.http.post<Product>(`${baseUrl}/products`, payload)),
    );
  }

  updateProduct(
    id: string,
    productLike: Partial<Product>,
    imageFileList?: FileList,
  ): Observable<Product> {
    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map((imageNames) => ({ ...productLike, images: [...currentImages, ...imageNames] })),
      switchMap((payload) =>
        this.http.patch<Product>(`${baseUrl}/products/${encodeURIComponent(id)}`, payload)),
    );
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${baseUrl}/products/${encodeURIComponent(id)}`);
  }

  private uploadImages(images?: FileList): Observable<string[]> {
    if (!images?.length) return of([]);

    const uploads = Array.from(images).map((file) => this.uploadImage(file));
    return forkJoin(uploads);
  }

  private uploadImage(imageFile: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', imageFile);

    return this.http
      .post<{ fileName: string }>(`${baseUrl}/files/product`, formData)
      .pipe(map((response) => response.fileName));
  }
}
