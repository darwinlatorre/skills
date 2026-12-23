# Conventions and Imports

## File naming

| Artifact | File | Class or export |
| --- | --- | --- |
| Component, page, layout | `<name>.ts` | `<Name>` |
| Template | `<name>.html` | — |
| Service | `<name>.service.ts` | `<Name>Service` |
| HTTP service | `data-access/<feature>-api.service.ts` | `<Feature>ApiService` |
| Queries, mutations | `data-access/<feature>.queries.ts`, `.mutations.ts` | `<Feature>Queries`, `<Feature>Mutations` |
| Query keys | `data-access/<feature>-query-keys.ts` | `<feature>QueryKeys` |
| Object shape | `models/<name>.interface.ts` | `<Name>` |
| Closed value set, alias | `models/<name>.type.ts` | `<Name>` |
| Labels and options of a value set | `models/<name>.options.ts` | `<NAME>_OPTIONS` |
| Write DTO | `<operation>-<entity>.dto.ts` | `<Operation><Entity>Dto` |
| Pipe | `<name>-pipe.ts` | `<Name>Pipe` |
| Guard | `<name>-guard.ts` | `<name>Guard` |
| Interceptor | `<name>.interceptor.ts` | `<name>Interceptor` |
| Routes | `<name>.routes.ts` | `<name>Routes` + default |
| Form validators, mapping | `<form>.validators.ts`, `<form>.mapper.ts`, beside the form | functions |
| Shared utility | `shared/utils/<topic>-utils.ts` | functions |
| Test | `<name>.spec.ts` | — |

- Never use legacy `.component.ts` suffixes. The folder already says `component`.
- Kebab-case every file and folder. No spaces, no PascalCase paths.
- Export one primary symbol per file. Route files also export default.

## Models

```ts
// models/gender.type.ts
export type Gender = 'kid' | 'men' | 'unisex' | 'women';

// models/product.interface.ts
import type { Gender } from './gender.type';

export interface Product {
  id: string;
  title: string;
  gender: Gender;
}
```

- One interface or type per file in the feature's `models/`, including response wrappers.
- No `I` prefix (`IProduct`) and no class for a data shape. Interfaces are erased; classes imply behavior.
- Use string unions for closed domain sets; the values match the API contract exactly. When the code also lists the values, derive the type from them: `export const SIZES = [...] as const; export type Size = (typeof SIZES)[number]`.
- Import an entity from the feature that owns it. `products` may import `User` from `auth/models`; do not duplicate the shape.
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
import { ProductsApiService } from '../data-access/products-api.service';
import { Product } from '../models/product.interface';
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
