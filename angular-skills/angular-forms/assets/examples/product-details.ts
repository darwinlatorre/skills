// Example: smart form component with computed state and a file input.
// See references/forms-and-validation.md

import { Component, computed, inject, input, type OnDestroy, type OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { injectMutation } from '@tanstack/angular-query';

import { ProductCarousel } from '../../../../products/components/product-carousel/product-carousel';
import { ProductsMutations } from '../../../../products/data-access/products.mutations';
import type { CreateProductDto } from '../../../../products/dto/create-product.dto';
import type { Gender } from '../../../../products/models/gender.type';
import type { Product } from '../../../../products/models/product.interface';
import { type Size, SIZES } from '../../../../products/models/size.type';
import { FormErrorLabel } from '../../../../shared/components/form-error-label/form-error-label';
import { FormUtils } from '../../../../shared/utils/form-utils';

@Component({
  selector: 'app-product-details',
  imports: [ProductCarousel, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit, OnDestroy {
  product = input.required<Omit<Product, 'user'>>();

  private router = inject(Router);
  private readonly mutations = inject(ProductsMutations);
  private formBuilder = inject(FormBuilder);

  readonly saveProduct = injectMutation(() => this.mutations.save());
  wasSaved = signal(false);
  private readonly tempImages = signal<string[]>([]);
  private readonly savedImages = signal<string[]>([]);
  private files: readonly File[] = [];

  imagesToCarousel = computed(() => [...this.savedImages(), ...this.tempImages()]);

  readonly sizes = SIZES;

  productForm = this.formBuilder.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: this.formBuilder.nonNullable.control<Size[]>([]),
    tags: [''],
    gender: ['men' as Gender, [Validators.required, Validators.pattern(/^(men|women|kid|unisex)$/)]],
  });

  ngOnInit(): void {
    const product = this.product();
    this.savedImages.set(product.images);
    this.productForm.reset({
      title: product.title,
      description: product.description,
      slug: product.slug,
      price: product.price,
      stock: product.stock,
      sizes: product.sizes,
      tags: product.tags.join(','),
      gender: product.gender,
    });
  }

  onSizeClicked(size: Size): void {
    const current = [...(this.productForm.value.sizes ?? [])];
    const index = current.indexOf(size);

    if (index >= 0) current.splice(index, 1);
    else current.push(size);

    this.productForm.patchValue({ sizes: current });
  }

  onFilesChanged(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.clearFileSelection();
    this.files = Array.from(input.files ?? []);
    this.tempImages.set(this.files.map((file) => URL.createObjectURL(file)));
    input.value = '';
  }

  ngOnDestroy(): void {
    this.clearFileSelection();
  }

  private clearFileSelection(): void {
    this.tempImages().forEach((url) => URL.revokeObjectURL(url));
    this.tempImages.set([]);
    this.files = [];
  }

  async onSubmit(): Promise<void> {
    this.productForm.markAllAsTouched();
    if (!this.productForm.valid || this.saveProduct.isPending()) return;

    const { tags, ...fields } = this.productForm.getRawValue();
    const payload: CreateProductDto = {
      ...fields,
      tags: tags.toLowerCase().split(',').map((tag) => tag.trim()).filter(Boolean),
    };

    const id = this.product().id;
    const files = this.files;
    const images = this.savedImages();
    this.wasSaved.set(false);
    try {
      const saved = await this.saveProduct.mutateAsync(
        id === 'new'
          ? { mode: 'create', payload: { ...payload, images }, files }
          : {
              mode: 'update',
              id,
              payload: files.length ? { ...payload, images } : payload,
              files,
            },
      );
      this.savedImages.set(saved.images);
      this.clearFileSelection();
      if (id === 'new') void this.router.navigate(['/admin/products', saved.id]);
    } catch {
      // The mutation exposes the error to the template.
      return;
    }

    this.wasSaved.set(true);
    setTimeout(() => this.wasSaved.set(false), 3000);
  }
}
