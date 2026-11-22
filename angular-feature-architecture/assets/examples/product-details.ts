// Example: smart form component with computed state and a file input.
// See references/forms-and-validation.md

import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ProductCarousel } from '../../../../products/components/product-carousel/product-carousel';
import { Product } from '../../../../products/interfaces/product.interface';
import { ProductsService } from '../../../../products/services/products.service';
import { FormErrorLabel } from '../../../../shared/components/form-error-label/form-error-label';
import { FormUtils } from '../../../../utils/form-utils';

@Component({
  selector: 'product-details',
  imports: [ProductCarousel, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  product = input.required<Product>();

  private router = inject(Router);
  private productsService = inject(ProductsService);
  private formBuilder = inject(FormBuilder);

  wasSaved = signal(false);
  tempImages = signal<string[]>([]);
  imageFileList: FileList | undefined;

  imagesToCarousel = computed(() => [...this.product().images, ...this.tempImages()]);

  readonly sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  productForm = this.formBuilder.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    gender: ['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]],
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

  onSizeClicked(size: string): void {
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
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched();
    if (!isValid) return;

    const formValue = this.productForm.value;
    const payload: Partial<Product> = {
      ...(formValue as Partial<Product>),
      tags: formValue.tags?.toLowerCase().split(',').map((tag) => tag.trim()),
    };

    if (this.product().id === 'new') {
      const created = await firstValueFrom(
        this.productsService.createProduct(payload, this.imageFileList),
      );
      this.router.navigate(['/admin/products', created.id]);
    } else {
      await firstValueFrom(
        this.productsService.updateProduct(this.product().id, payload, this.imageFileList),
      );
    }

    this.wasSaved.set(true);
    setTimeout(() => this.wasSaved.set(false), 3000);
  }
}
