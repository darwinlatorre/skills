# Components and Templates

## Component metadata

```ts
@Component({
  selector: 'product-card',
  imports: [RouterLink, SlicePipe, ProductImagePipe],
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
}
```

- Class name is the PascalCase entity without a `Component` suffix: `ProductCard`, `HomePage`, `ProductDetails`.
- `standalone` is implicit on modern Angular. Do not declare it, and do not declare `NgModule`s for new code.
- Always list `imports` explicitly, even when empty: `imports: []`. It documents the template's dependencies.
- Always use `templateUrl`. Never inline `template` for a component with markup.
- Use `styleUrl`/`styles` only when the component truly owns scoped styles. Prefer the project's global utility system; inline `styles` is acceptable for a third-party widget wrapper.
- Use `ChangeDetectionStrategy.OnPush` when the component is signal-driven and the project already adopts it. Do not mix strategies inside one feature.

## Selector naming

| Kind | Selector | Example |
| --- | --- | --- |
| Page | `app-<name>-page` | `app-home-page`, `app-login-page` |
| Layout | `app-<name>-layout` | `app-store-front-layout` |
| Shared component | `app-<name>` | `app-pagination` |
| Feature component | `<name>` | `product-card`, `product-table`, `front-navbar` |
| Form helper | `<name>` | `form-error-label` |

The `app-` prefix marks composition points owned by the shell. Feature components use the bare business name so templates read like the domain.

## Folder per component

```text
products/components/product-card/
  product-card.ts
  product-card.html
```

- One folder per component, page, or layout. Never place `*.ts` directly in `components/` or `pages/`.
- File names are kebab-case and match the folder: `product-card/product-card.ts`.
- Co-locate `.html`, styles, and `.spec.ts` in the same folder.
- A page-private component lives under the page: `product-admin-page/product-details/`. Promote it to the feature's `components/` only when a second page needs it.

## Atomicity and composition

Build UI bottom-up and let pages compose:

```text
shared/components/pagination          <- business-neutral, any feature
products/components/product-card      <- presentational, product data in
products/components/product-table     <- presentational, collection in
store-front/pages/home-page           <- container: service + resource + composition
```

- **Presentational components** receive data only through `input()`. They inject no feature service and own no HTTP. `ProductCard`, `ProductTable`, and `ProductCarousel` follow this.
- **Container pages** inject services, own resources, and pass data down. `HomePage`, `GenderPage`, and `ProductsAdminPage` follow this.
- A component may inject a service when it *is* the shell for that concern, such as `FrontNavbar` reading `AuthService`. Keep that exception visible and rare.
- `shared/` holds only business-neutral UI (`pagination`, `form-error-label`, a logging interceptor). Business logic stays in its owning feature.
- Do not create a component before a second consumer exists. Extract on the second use, not the first guess.

### Atomic Design as a philosophy, not a folder tree

Apply Brad Frost's five levels as a mental ladder for *when* to split, never as a directory scheme:

| Level | Question it answers | In this codebase |
| --- | --- | --- |
| Atom | Can this render alone and knows nothing about the business? | `form-error-label`, a product image |
| Molecule | Do a few atoms form one meaningful unit? | `product-card` |
| Organism | Does a group of molecules own a section? | `product-table`, `product-carousel`, `pagination` |
| Template | Is there a persistent shell for routed content? | `store-front-layout`, `admin-dashboard-layout` |
| Page | Does it load data and compose the rest? | `home-page`, `product-details` |

Rules:

- The level decides extraction, not location. Every file still lives in its owning feature under `components/`, `pages/`, or `layouts/`.
- Never create `src/app/atoms/`, `molecules/`, or `organisms/`. Global technical folders break ownership and force cross-feature imports.
- Use the ladder bottom-up: a unit is an atom until a second element joins it, a molecule until it owns a section, an organism until it is routed.
- A page is the only level allowed to inject a feature service and orchestrate data. If an atom or molecule needs a service, it is misclassified.
- Business-neutral atoms that proved reuse move to `shared/`; the rest stay where the business lives.
- Do not split for symmetry. Two atoms used once are one molecule.

See [structure and boundaries](structure-and-boundaries.md) for folder ownership.

## Templates

Use the built-in control flow only. Do not import `CommonModule`, `*ngIf`, or `*ngFor`:

```html
@for (product of productsResourse$.value()?.products; track $index) {
  <product-card [product]="product" />
} @empty {
  <p>No hay productos disponibles</p>
}

@if (authService.isAdmin()) {
  <a routerLink="/admin" class="btn text-accent">Admin Panel</a>
} @else if (authService.authStatus() === 'not-authenticated') {
  <a routerLink="/auth/login" class="btn btn-secondary">Login</a>
} @else {
  <a class="btn btn-ghost">...</a>
}
```

- `track` is mandatory: `track $index` for stateless lists, `track product.id` for stable identity.
- Always handle `@empty` for a collection that can be empty.
- Call signals in the template: `product().title`, `hasError()`. Never expose a `.value` property.
- Bind classes conditionally with `[class.btn-primary]="condition"` instead of string-concatenating `class`.
- Bind navigation with `[routerLink]="['/product', product().slug]"` or `routerLink="/gender/men"` for static paths.
- Keep logic out of templates. Computed values and pipes belong in the class or a pipe.

## Swiper for carousels and sliders

Swiper is the house choice for carousels, sliders, product galleries, and touch/hero sections. It is dependency-free, framework-agnostic, and works with Angular through a `viewChild` container.

### Install the latest version

```bash
npm install swiper
```

Verified facts for v14 (current `14.4.0`, released 2026-10-30):

- v14 is a ground-up TypeScript rewrite. Upgrading from v12 requires no code changes: options, events, methods, and module imports behave the same. v13 was skipped.
- Zero runtime dependencies; types ship with the package.
- Browser baseline raised to Chrome/Edge 110+, Safari 16.4+ (iOS 16.4+), Firefox 110+. Stay on v12 if the project must support older browsers.
- Node >= 20.19 is required to build the library, not to consume it.
- Pin the major version in `package.json` (`"swiper": "^14.4.0"`) and read the changelog before crossing a major.

### Wire it into a component

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, input, viewChild } from '@angular/core';
import Swiper from 'swiper';
import { A11y, Autoplay, Navigation, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

@Component({
  selector: 'product-slider',
  imports: [],
  templateUrl: './product-slider.html',
})
export class ProductSlider implements AfterViewInit, OnDestroy {
  images = input.required<string[]>();
  private sliderRef = viewChild.required<ElementRef<HTMLElement>>('slider');
  private swiper?: Swiper;

  ngAfterViewInit(): void {
    this.swiper = new Swiper(this.sliderRef().nativeElement, {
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
```

```html
<div class="swiper" #slider>
  <div class="swiper-wrapper">
    @for (image of images(); track $index) {
      <div class="swiper-slide">
        <img [src]="image | productImage" alt="Product image" />
      </div>
    }
  </div>
  <div class="swiper-pagination"></div>
  <div class="swiper-button-prev"></div>
  <div class="swiper-button-next"></div>
</div>
```

### Rules

- Import `Swiper` from `swiper`, modules from `swiper/modules`, and only the CSS for the modules used. Do not import `swiper/css/bundle` for two modules.
- Every module listed in config must also be registered in `modules`. Registering without configuring, or configuring without registering, silently does nothing.
- Initialize in `ngAfterViewInit`, when the slides exist in the DOM. A signal input does not guarantee markup before that point.
- Wrap the component in `implements AfterViewInit, OnDestroy` and call `swiper.destroy(true, true)` on destroy. For a changed slide count, `swiper.update()` is enough; destroy and re-init only when the structure changes.
- Keep the Swiper container in the template with `#ref`; never query the document. `viewChild.required` is the access path.
- Give the wrapper a fixed height. Swiper needs a measurable container, so the component owns `styles` or a utility class for it.
- Include the `A11y` module and a real `alt` on every image. A carousel is a common accessibility failure.
- Swiper is a presentational widget: it receives data through `input()` and injects no feature service.
- `swiper/element` (web component `<swiper-container>`) is an alternative when declarative markup is preferred. Prefer the imperative form above to match the house pattern.

## Pipes

```ts
@Pipe({ name: 'productImage' })
export class ProductImagePipe implements PipeTransform {
  transform(value: null | string | string[]): string {
    /* normalize null, blob:, single, and array inputs */
  }
}
```

- A pipe must be pure and total: handle `null`, empty arrays, and each supported shape explicitly.
- Name the pipe after the concern (`productImage`), not the mechanism (`imageUrlPipe`).
- File name is `<name>-pipe.ts`; class is `<Name>Pipe`.
- Use built-in pipes in templates before writing one: `slice`, `currency`, `date`, `async`.
