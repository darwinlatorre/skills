// Example: presentational component. Data in through input(), no service injected.
// See references/components-and-templates.md

import { SlicePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Product } from '../../interfaces/product.interface';
import { ProductImagePipe } from '../../pipes/product-image-pipe';

@Component({
  selector: 'product-card',
  imports: [RouterLink, SlicePipe, ProductImagePipe],
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
}
