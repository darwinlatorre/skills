// Example: smart form component with computed state and a file input.
// See references/forms-and-validation.md

import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { injectMutation } from '@tanstack/angular-query';

import { ProductCarousel } from '../../../../products/components/product-carousel/product-carousel';
import { Gender, type Product, Size } from '../../../../products/interfaces/product.interface';
import { ProductsMutations } from '../../../../products/queries/products.mutations';
import { FormErrorLabel } from '../../../../shared/components/form-error-label/form-error-label';
import { FormUtils } from '../../../../utils/form-utils';

@Component({
  selector: 'product-details',
  imports: [ProductCarousel, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  product = input.required<Omit<Product, 'user'>>();

  private router = inject(Router);
  private readonly mutations = inject(ProductsMutations);
  private formBuilder = inject(FormBuilder);

  readonly saveProduct = injectMutation(() => this.mutations.save());
  wasSaved = signal(false);
  tempImages = signal<string[]>([]);
  imageFileList: FileList | undefined;

  imagesToCarousel = computed(() => [...this.product().images, ...this.tempImages()]);

  readonly sizes = Object.values(Size);

  productForm = this.formBuilder.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: this.formBuilder.nonNullable.control<Size[]>([]),
    images: this.formBuilder.nonNullable.control<string[]>([]),
    tags: [''],
    gender: [Gender.Men, [Validators.required, Validators.pattern(/^(men|women|kid|unisex)$/)]],
  });

  ngOnInit(): void {
    const product = this.product();
    this.productForm.reset({
      title: product.title,
      description: product.description,
      slug: product.slug,
      price: product.price,
      stock: product.stock,
      sizes: product.sizes,
      images: product.images,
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
    const files = (event.target as HTMLInputElement).files;
    this.imageFileList = files ?? undefined;
    this.tempImages.set(Array.from(files ?? []).map((file) => URL.createObjectURL(file)));
  }

  async onSubmit(): Promise<void> {
    this.productForm.markAllAsTouched();
    if (!this.productForm.valid || this.saveProduct.isPending()) return;

    const formValue = this.productForm.getRawValue();
    const payload: Partial<Product> = {
      ...formValue,
      tags: formValue.tags.toLowerCase().split(',').map((tag) => tag.trim()).filter(Boolean),
    };

    const id = this.product().id;
    const files = this.imageFileList;
    this.wasSaved.set(false);
    try {
      const saved = await this.saveProduct.mutateAsync(
        id === 'new' ? { mode: 'create', payload, files } : { mode: 'update', id, payload, files },
      );
      if (id === 'new') void this.router.navigate(['/admin/products', saved.id]);
    } catch {
      // The mutation exposes the error to the template.
      return;
    }

    this.wasSaved.set(true);
    setTimeout(() => this.wasSaved.set(false), 3000);
  }
}
