# Structure and Boundaries

## Organize by ownership

- Make business capabilities recognizable from the directory tree (Screaming Architecture).
- Allow distinct experiences such as `store-front/` and `admin-dashboard/` to compose capabilities such as `products/`.
- Keep bootstrap and application composition small. Do not add a mandatory `features/` wrapper or `core/` folder merely to match a template.
- Create technical folders such as `services/`, `queries/`, `dto/`, and `interfaces/` only when their contents justify them.
- Apply the same ownership and naming rules across features; do not require identical subfolders.

## Co-locate components

- Give each component, page, and layout its own folder. Never scatter component files directly inside `components/` or `pages/`.
- Keep `.ts`, external `.html`, applicable styles, and `.spec.ts` together. Use `templateUrl`, not inline `template`.
- Use `.css` in new projects; never introduce SCSS or Sass. In an existing project, preserve its stylesheet format unless a migration is requested. Do not generate empty style files. Follow [UI styling](../../angular-ui/references/component-libraries.md#style-by-responsibility).
- Keep a page-private component beneath its owning page. Move it to the feature's `components/` only when other pages in that feature need it.
- Keep independently reusable components as siblings, not nested inside an unrelated component.
- Use descriptive, consistent kebab-case file and folder names. Preserve the project's Angular filename convention; do not mandate legacy `.component.ts` suffixes.
- Use `layouts/` consistently rather than mixing singular and plural folder names.

## Apply Atomic Design without its folders

Feature ownership determines where files live. Use the [UI composition guide](../../angular-ui/references/components-and-templates.md#atomic-design-as-a-philosophy-not-a-folder-tree) to decide when to extract a component.

## Control dependencies

- Keep product-specific models, services, and components in `products/` even when multiple experiences consume them.
- Put an element in `shared/` only when it is business-neutral and has demonstrated cross-feature reuse. Do not move business logic there to shorten imports.
- Consume another feature's reusable capabilities, not its pages or layouts. Avoid circular imports.
- Do not introduce stores, mappers, ports, repositories, or facades solely to populate a directory tree.

## Illustrative layout

Create only the files required by the change; this tree is not mandatory scaffolding.

```text
src/app/
  products/
    components/
      product-card/
        product-card.ts
        product-card.html
        product-card.css
        product-card.spec.ts
    dto/
      create-product.dto.ts
      update-product.dto.ts
    services/
      products.service.ts
    queries/
      products.keys.ts
      products.queries.ts
      products.mutations.ts
    interfaces/
      product.interface.ts
  store-front/
    pages/
      home-page/
        home-page.ts
        home-page.html
    layouts/
      store-front-layout/
        store-front-layout.ts
        store-front-layout.html
    store-front.routes.ts
  shared/
    components/
      pagination/
      form-error-label/
  app.routes.ts
```

## Refactor existing code

Apply this procedure only when the user explicitly requests refactoring. Do not reorganize existing code merely to enforce these conventions while implementing another task; apply them to new code without expanding the requested scope.

1. Identify current owners, import consumers, routes, and applicable tests.
2. Move one coherent slice at a time; update every reference, including template and style paths.
3. Preserve exports, provider scope, URLs, and observable behavior unless explicitly changing them.
4. Verify imports, component resources, focused behavior tests, and build results.
5. Do not treat the reference repository as infallible or refactor unrelated features automatically.
