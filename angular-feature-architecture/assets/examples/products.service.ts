// Example: feature service with request cache, sentinel entity, and upload pipeline.
// See references/services-and-http.md

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { User } from '../../auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '../interfaces/product.interface';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User,
};

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);

  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>();

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;
    const key = `${limit}-${offset}-${gender}`;

    if (this.productsCache.has(key)) {
      return of(this.productsCache.get(key)!);
    }

    return this.http
      .get<ProductsResponse>(`${baseUrl}/products`, { params: { limit, offset, gender } })
      .pipe(tap((response) => this.productsCache.set(key, response)));
  }

  getProductBySlug(slug: string): Observable<Product> {
    if (this.productCache.has(slug)) {
      return of(this.productCache.get(slug)!);
    }

    return this.http
      .get<Product>(`${baseUrl}/products/${slug}`)
      .pipe(tap((product) => this.productCache.set(slug, product)));
  }

  getProductById(id: string): Observable<Product> {
    if (id === 'new') return of(emptyProduct);
    if (this.productCache.has(id)) return of(this.productCache.get(id)!);

    return this.http
      .get<Product>(`${baseUrl}/products/${id}`)
      .pipe(tap((product) => this.productCache.set(id, product)));
  }

  createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map((imageNames) => ({ ...productLike, images: [...currentImages, ...imageNames] })),
      switchMap((payload) => this.http.post<Product>(`${baseUrl}/products`, payload)),
      tap((product) => this.updateProductCache(product)),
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
      switchMap((payload) => this.http.patch<Product>(`${baseUrl}/products/${id}`, payload)),
      tap((product) => this.updateProductCache(product)),
    );
  }

  updateProductCache(product: Product): void {
    this.productCache.set(product.id, product);

    this.productsCache.forEach((response) => {
      response.products = response.products.map((current) =>
        current.id === product.id ? product : current,
      );
    });
  }

  uploadImages(images?: FileList): Observable<string[]> {
    if (!images) return of([]);

    const uploads = Array.from(images).map((file) => this.uploadImage(file));
    return forkJoin(uploads);
  }

  uploadImage(imageFile: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', imageFile);

    return this.http
      .post<{ fileName: string }>(`${baseUrl}/files/product`, formData)
      .pipe(map((response) => response.fileName));
  }
}
