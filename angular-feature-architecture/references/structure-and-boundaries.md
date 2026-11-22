# Structure and Boundaries

## Organize by ownership

- Make business capabilities recognizable from the directory tree (Screaming Architecture).
- Allow distinct experiences such as `store-front/` and `admin-dashboard/` to compose capabilities such as `products/`.
- Keep bootstrap and application composition small. Do not add a mandatory `features/` wrapper or `core/` folder merely to match a template.
- Create `components/`, `pages/`, `services/`, `queries/`, `interfaces/`, `guards/`, `pipes/`, and `layouts/` only when their contents justify them.
- Apply the same ownership and naming rules across features; do not require identical subfolders.

## Co-locate components

- Give each component, page, and layout its own folder. Never scatter component files directly inside `components/` or `pages/`.
- Keep `.ts`, external `.html`, applicable styles, and `.spec.ts` together. Use `templateUrl`, not inline `template`.
- Do not require SCSS. Use `.scss` only when explicitly requested or specified by the project's configuration or documented conventions. Otherwise preserve the existing style format; for new projects without a specified format, use Angular's default CSS. Do not migrate stylesheet strategies or generate empty style files just for this rule.
- Keep a page-private component beneath its owning page. Move it to the feature's `components/` only when other pages in that feature need it.
- Keep independently reusable components as siblings, not nested inside an unrelated component.
- Use descriptive, consistent kebab-case file and folder names. Preserve the project's Angular filename convention; do not mandate legacy `.component.ts` suffixes.
- Use `layouts/` consistently rather than mixing singular and plural folder names.

## Apply Atomic Design without its folders

- Use atom, molecule, organism, template, and page as composition levels, not directory names.
- Keep every level inside its owning feature. Do not create global `atoms/`, `molecules/`, or `organisms/`; that reintroduces technical folders and cross-feature imports.
- The level answers *when* to extract. Ownership answers *where* the file lives.
- Read [components and templates](components-and-templates.md#atomic-design-as-a-philosophy-not-a-folder-tree) for the level-to-folder mapping.

## Control dependencies

- Keep HTTP in feature services and server-state policy in the owning feature's `queries/`. Keep presentation and form coordination close to the page or component.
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
