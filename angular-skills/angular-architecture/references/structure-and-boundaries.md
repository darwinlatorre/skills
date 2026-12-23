# Structure and Boundaries

## Organize by ownership

- Make business capabilities recognizable from the directory tree (Screaming Architecture).
- Allow distinct experiences such as `store-front/` and `admin-dashboard/` to compose capabilities such as `products/`.
- Keep bootstrap and application composition small. Do not add a mandatory `features/` wrapper or `core/` folder merely to match a template.
- Let a feature grow with its real size:

| Size | Layout |
| --- | --- |
| Small | Files directly in the feature: one screen, the API service, a model, the routes |
| Medium | `pages/`, `components/`, `data-access/`, `models/`, and `dto/`, each only when it has contents |
| Large | One folder per subdomain, such as `items/` and `categories/`, that share `data-access/` |

- Do not create `utils/` in a feature. Name a file after its responsibility and put it beside its owner: `item-form.validators.ts` and `item-form.mapper.ts` in the form's folder, URL parsing in the page's folder.
- Keep `shared/utils/` only for independent functions with several consumers and no more natural place.
- Put a service that several pages use, and that is not data access, beside the feature's routes.
- Apply the same ownership and naming rules across features; do not require identical subfolders.

## Co-locate components

- Give each component, page, and layout its own folder. Never scatter component files directly inside `components/` or `pages/`.
- Keep `.ts`, external `.html`, applicable styles, and `.spec.ts` together. Use `templateUrl`, not inline `template`.
- Use `.css` in new projects; never introduce SCSS or Sass. In an existing project, preserve its stylesheet format unless a migration is requested. Do not generate empty style files. Follow [UI styling](../../angular-ui/references/component-libraries.md#style-by-responsibility).
- Put a page-private component directly in the page's folder, without an intermediate `components/`. Move it to the feature's `components/` only when other pages in that feature need it.
- Keep independently reusable components as siblings, not nested inside an unrelated component.
- Use descriptive, consistent kebab-case file and folder names. Preserve the project's Angular filename convention; do not mandate legacy `.component.ts` suffixes.
- Put the layout, navigation, and menus that contain the whole application in `workspace/`. A distinct experience keeps its own `layouts/`.

## Apply Atomic Design without its folders

Feature ownership determines where files live. Use the [UI composition guide](../../angular-ui/references/components-and-templates.md#atomic-design-as-a-philosophy-not-a-folder-tree) to decide when to extract a component.

## Control dependencies

```text
app, workspace/  →  features  →  core/, shared/
```

- Import only in that direction. `shared/` and `core/` never import a feature or `workspace/`, and a feature never imports `workspace/`.
- Add `core/` when application-wide state such as the session exists, not before.
- Inside a feature, `data-access/`, `models/`, `dto/`, and `components/` never import from `pages/`.
- Place a file in the narrowest scope that uses it, and move it up only when a second consumer appears:

| Used by | Location |
| --- | --- |
| One page | The page's folder |
| Several pages of a feature | The feature |
| Several features, without business knowledge | `shared/` |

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
    data-access/
      products-api.service.ts
      products-query-keys.ts
      products.queries.ts
      products.mutations.ts
    models/
      product.interface.ts
      gender.type.ts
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
  workspace/
    app-layout/
    main-nav/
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
