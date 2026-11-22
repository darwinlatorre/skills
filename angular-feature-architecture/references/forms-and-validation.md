# Forms and Validation

## Build the form in the class

```ts
@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-page.html',
})
export class LoginPage {
  formBuilder = inject(FormBuilder);
  router = inject(Router);
  authService = inject(AuthService);

  hasError = signal(false);
  isPosting = signal(false);

  loginForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
}
```

- `ReactiveFormsModule` is imported per component. Never import it globally.
- Build the form with `FormBuilder.group({...})` as a field initializer. Do not build it in `ngOnInit`.
- Initial value first, validators array second. One validator may be passed bare.
- Import only the validators actually used.
- Keep the form, the submit handler, and its feedback signals in the same class.

## Submit flow

```ts
async onSubmit() {
  this.productForm.markAllAsTouched();
  if (!this.productForm.valid || this.saveProduct.isPending()) return;

  const { tags, ...fields } = this.productForm.getRawValue();
  const payload = {
    ...fields,
    tags: tags.toLowerCase().split(',').map((tag) => tag.trim()).filter(Boolean),
  };
  const id = this.product().id;
  try {
    const saved = await this.saveProduct.mutateAsync(
      id === 'new' ? { mode: 'create', payload } : { mode: 'update', id, payload },
    );
    if (id === 'new') void this.router.navigate(['/admin/products', saved.id]);
  } catch {
    // Render the mutation error in the template.
  }
}
```

- Validate, mark all as touched, then return early. Never submit an invalid form.
- Normalize the typed payload once, before the request.
- Use `injectMutation` and read its pending and error signals. See the [form example](../assets/examples/product-details.ts) for uploads and [server state](server-state-with-tanstack-query.md) for invalidation.
- Reset a transient feedback signal with `setTimeout`; do not leave it on.
- On create, navigate to the created entity using the id the server returned.

## Validators in one place

```ts
export class FormUtils {
  static slugPattern = '^[a-z0-9_]+(?:-[a-z0-9_]+)*$';

  static getTextError(errors: ValidationErrors): string | null {
    for (const key of Object.keys(errors)) {
      switch (key) {
        case 'required': return 'Este campo es requerido';
        case 'minlength': return `Mínimo de ${errors['minlength'].requiredLength} caracteres.`;
        case 'pattern': return 'Error de patrón contra expresión regular';
        default: return `Error de validación no controlado ${key}`;
      }
    }
    return null;
  }

  static isValidField(form: FormGroup, fieldName: string): boolean {
    const control = form.controls[fieldName];
    return !!control.errors && control.touched;
  }

  static isFieldOneEqualFieldTwo(field1: string, field2: string) {
    return (group: AbstractControl) => {
      const a = group.get(field1)?.value;
      const b = group.get(field2)?.value;
      return a === b ? null : { passwordsNotEqual: true };
    };
  }
}
```

- Keep regex patterns and validator factories as `static` members of one `FormUtils` class in `app/utils/`.
- Return `null` when valid and an error object when invalid. Never throw from a validator.
- A cross-field validator returns a factory that receives the group.
- An async validator returns `Promise<ValidationErrors | null>` or an observable; keep the simulated delay out of production code.
- Add a message for every error key you emit, including the `default` branch so an unknown key is visible.

## Display errors with one component

```ts
@Component({ selector: 'form-error-label', imports: [], templateUrl: './form-error-label.html' })
export class FormErrorLabel {
  control = input.required<AbstractControl>();

  get errorMessage() {
    const errors = this.control().errors ?? {};
    return this.control().touched && Object.keys(errors).length > 0
      ? FormUtils.getTextError(errors)
      : null;
  }
}
```

```html
<input class="input input-bordered w-full" formControlName="title"
  [class.border-red-500]="productForm.get('title')?.errors ?? false" />
<form-error-label [control]="productForm.get('title')!" />
```

- One shared component renders every field error. Do not repeat the message logic per field.
- Pass the control, not the form and the name. The component owns the touched/errors rule.
- Show the error only when touched; an untouched invalid field is not a user error yet.

## Array and toggle fields

- For a multi-select value, read the current array, mutate a copy, then `patchValue` the whole array. Do not push into `form.value` and assume Angular notices.
- For tag-like free text, store the raw string in the control and split it at submit time.
- For file inputs, keep the `FileList` outside the form when the form model is JSON, and merge the uploaded names into the payload.

## Testing forms

- Assert the observable effect of the rule: the payload sent, the navigation, the feedback signal. Not that a validator exists.
- Test one case per rule: required, min length, pattern, and each cross-field rule you add.
