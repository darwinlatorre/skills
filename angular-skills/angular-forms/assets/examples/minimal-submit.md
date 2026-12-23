# One Field and One Submit

This Reactive Forms example updates only a product title. It assumes the existing product mutation accepts a partial update. Adapt the import to the feature; the [data-access layer](../../../angular-data-access/references/server-state-with-tanstack-query.md) owns the request and cache invalidation.

`product-title.ts`

```ts
import { Component, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectMutation } from '@tanstack/angular-query';

import { ProductsMutations } from '../../../../products/data-access/products.mutations';

@Component({
  selector: 'app-product-title',
  imports: [ReactiveFormsModule],
  templateUrl: './product-title.html',
})
export class ProductTitle {
  private readonly mutations = inject(ProductsMutations);
  readonly productId = input.required<string>();
  readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S/)]],
  });
  readonly save = injectMutation(() => this.mutations.save());

  submit(): void {
    this.form.markAllAsTouched();
    if (!this.form.valid || this.save.isPending()) return;

    this.save.mutate({
      mode: 'update',
      id: this.productId(),
      payload: { title: this.form.controls.title.value.trim() },
    });
  }
}
```

`product-title.html`

```html
<form [formGroup]="form" (ngSubmit)="submit()">
  <label for="title">Title</label>
  <input id="title" formControlName="title"
    [attr.aria-invalid]="form.controls.title.touched && form.controls.title.invalid ? 'true' : null"
    [attr.aria-describedby]="form.controls.title.touched && form.controls.title.invalid ? 'title-error' : null" />
  @if (form.controls.title.touched && form.controls.title.invalid) {
    <p id="title-error">Enter a title.</p>
  }

  <button type="submit" [disabled]="save.isPending()">Save</button>
  @if (save.isPending()) {
    <p role="status">Saving…</p>
  } @else if (save.isError()) {
    <p role="alert">Could not save the title.</p>
  } @else if (save.isSuccess()) {
    <p role="status">Title saved.</p>
  }
</form>
```

For repeated field errors, use the [shared error label](form-error-label.ts). For file uploads or multiple fields, consult the [advanced form](product-details.ts).
