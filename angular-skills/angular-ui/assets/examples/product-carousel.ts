// Example: viewChild, lifecycle, and a third-party widget with scoped styles.
// See references/components-and-templates.md

import {
  AfterViewInit,
  Component,
  ElementRef,
  input,
  OnChanges,
  SimpleChanges,
  viewChild,
} from '@angular/core';
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { ProductImagePipe } from '../../pipes/product-image-pipe';

@Component({
  selector: 'app-product-carousel',
  imports: [ProductImagePipe],
  templateUrl: './product-carousel.html',
  styles: `
    .swiper {
      width: 100%;
      height: 500px;
    }
  `,
})
export class ProductCarousel implements AfterViewInit, OnChanges {
  images = input.required<string[]>();
  swiperDiv = viewChild.required<ElementRef<HTMLElement>>('swiperDiv');
  swiper: Swiper | undefined;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['images'].firstChange) return;
    if (!this.swiper) return;

    this.swiper.destroy(true, true);

    const pagination = this.swiperDiv().nativeElement.querySelector('.swiper-pagination');
    if (pagination) pagination.innerHTML = '';

    setTimeout(() => this.swiperInit(), 100);
  }

  ngAfterViewInit(): void {
    this.swiperInit();
  }

  private swiperInit(): void {
    const element = this.swiperDiv().nativeElement;
    if (!element) return;

    this.swiper = new Swiper(element, {
      direction: 'horizontal',
      loop: true,
      modules: [Navigation, Pagination],
      pagination: { el: '.swiper-pagination' },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    });
  }
}
