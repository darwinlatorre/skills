// Example: Swiper 14 slider. Install with `npm install swiper`.
// See references/components-and-templates.md#swiper-for-carousels-and-sliders

import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  input,
  viewChild,
} from '@angular/core';
import Swiper from 'swiper';
import { A11y, Autoplay, Navigation, Pagination } from 'swiper/modules';

// Only the CSS for the modules in use.
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { ProductImagePipe } from '../../pipes/product-image-pipe';

@Component({
  selector: 'app-product-slider',
  imports: [ProductImagePipe],
  templateUrl: './swiper-slider.html',
  styles: `
    .swiper {
      width: 100%;
      height: 420px;
    }
  `,
})
export class ProductSlider implements AfterViewInit, OnDestroy {
  images = input.required<string[]>();

  private sliderRef = viewChild.required<ElementRef<HTMLElement>>('slider');
  private swiper?: Swiper;

  ngAfterViewInit(): void {
    this.swiper = new Swiper(this.sliderRef().nativeElement, {
      // Every module configured below must also be registered here.
      modules: [A11y, Autoplay, Navigation, Pagination],
      loop: true,
      autoplay: { delay: 4000, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      breakpoints: {
        0: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });
  }

  ngOnDestroy(): void {
    this.swiper?.destroy(true, true);
  }
}
