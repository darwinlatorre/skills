# Conventions and Imports

## File naming

| Artifact | File | Class or export |
| --- | --- | --- |
| Component, page, layout | `<name>.ts` | `<Name>` |
| Template | `<name>.html` | — |
| Service | `<name>.service.ts` | `<Name>Service` |
| Interface | `<name>.interface.ts` | `<Name>` |
| Write DTO | `<operation>-<entity>.dto.ts` | `<Operation><Entity>Dto` |
| Enum | inside `<name>.interface.ts` | `<Name>` |
| Pipe | `<name>-pipe.ts` | `<Name>Pipe` |
| Guard | `<name>-guard.ts` | `<name>Guard` |
| Interceptor | `<name>.interceptor.ts` | `<name>Interceptor` |
| Routes | `<name>.routes.ts` | `<name>Routes` + default |
| Utility | `<name>-utils.ts` | `<Name>Utils` |
| Test | `<name>.spec.ts` | — |

- Never use legacy `.component.ts` suffixes. The folder already says `component`.
- Kebab-case every file and folder. No spaces, no PascalCase paths.
- Export one primary symbol per file. Route files also export default.

## Interfaces

```ts
import { User } from '../../auth/interfaces/user.interface';

export interface ProductsResponse {
  count: number;
  pages: number;
  products: Product[];
}

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  slug: string;
  stock: number;
  sizes: Size[];
  gender: Gender;
  tags: string[];
  images: string[];
  user: User;
}

export enum Gender {
  Kid = 'kid',
  Men = 'men',
  Unisex = 'unisex',
  Women = 'women',
}

export enum Size {
  L = 'L',
  M = 'M',
  S = 'S',
  Xl = 'XL',
  Xs = 'XS',
  Xxl = 'XXL',
}
```

- One entity per interface, in `<entity>.interface.ts`.
- No `I` prefix (`IProduct`) and no class for a data shape. Interfaces are erased; classes imply behavior.
- Group a response wrapper with its entity and enums in the same file when they describe one aggregate.
- Enums for closed domain sets with explicit string values. Members are PascalCase; values match the API contract exactly.
- Import an entity from the feature that owns it. `products` may import `User` from `auth/interfaces`; do not duplicate the shape.
- Declare a private union type in the consumer file when it is not shared:

```ts
type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';
```

- Use `type` for unions, aliases, and function signatures; `interface` for object shapes.
- Never `any` in a public signature. `Partial<T>` for patch payloads, `Record<K, V>` for maps.

## Import ordering

```ts
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, type CanMatchFn } from '@angular/router';
import { firstValueFrom, forkJoin, map, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Product } from '../interfaces/product.interface';
import { ProductsService } from '../services/products.service';
```

Rules:

- One import statement per module. Never split a module across two statements.
- Group order: Angular framework, third-party (`rxjs`, `swiper`), then local relative paths. Separate groups with one blank line.
- Sort named bindings alphabetically inside the braces, case-insensitive.
- Mark type-only bindings with `type`: `import { Router, type CanMatchFn }`, `import { Pipe, type PipeTransform }`. It keeps runtime imports minimal.
- Import the canonical `environment`, never `environment.development`.
- Keep relative paths for local files. Do not introduce path aliases mid-project; if the project already has them, use them consistently.
- Declare module-level constants after imports and before the class:

```ts
const baseUrl = environment.baseUrl;
```

## Comments

- Comments explain a decision or a constraint, not the code. `// Se puede optimizar...` above a cache loop is acceptable.
- Do not leave dead code commented out. Delete it; the version history keeps it.
- Prefer a typed sentinel (`id: 'new'`) over a comment describing a magic string.
