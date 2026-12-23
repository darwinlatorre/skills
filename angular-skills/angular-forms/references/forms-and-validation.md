# Forms and Validation

Use the [single-field example](../assets/examples/minimal-submit.md) for the default Reactive Forms workflow. Keep the installed project's forms strategy; do not migrate between Reactive Forms and Signal Forms just to follow an example. For hosted identity providers, use the [Auth redirect](../../angular-auth/assets/examples/login-page.html), not a form that collects provider credentials.

## Build and submit

- For Reactive Forms, import `ReactiveFormsModule` locally and initialize a typed form with `FormBuilder` at the field declaration.
- Mark controls touched before checking validity. Block submissions while the form is invalid, validation is pending, or a save is in flight.
- Map form values to the operation's write DTO once; do not spread response models into requests. Read pending, error, and success from the mutation instead of duplicating its state. If the create flow navigates, use the identifier returned by the server.
- `mutateAsync` settles even after the component is destroyed. In `canDeactivate`, ask before leaving during a save, say that the data may already be saved, and [abort the request](../../angular-data-access/references/server-state-with-tanstack-query.md#writes-and-invalidation). Skip the navigation and the success message once the user left.
- Use [Data Access](../../angular-data-access/references/server-state-with-tanstack-query.md) for business writes and invalidation. For authentication actions, follow [Auth](../../angular-auth/SKILL.md).

## Validation and error display

- Reuse named patterns and validator factories where multiple forms need them. Return `null` on success or a `ValidationErrors` object on failure. Attach cross-field validators to the group and keep artificial delays out of production async validators.
- Map each emitted error key to a message, with a fallback for unknown errors. See the [validator and message examples](../assets/examples/form-utils.ts).
- Show field errors after touch or an attempted submit. Associate the message with the control. For repeated fields, pass the control to the [shared error label](../assets/examples/form-error-label.ts) rather than duplicating message logic.

## Arrays, toggles, and files

- Patch a new array for multi-select values; do not mutate the value exposed by the form in place.
- Keep free-text tags as text until submission, then normalize them for the API.
- Convert `FileList` to `readonly File[]` at the input boundary and pass the files separately from the JSON DTO. Omit untouched image fields on PATCH; consult [upload semantics](../../angular-data-access/references/services-and-http.md#compose-writes-with-uploads) when adding or removing images.
- Use the [advanced form](../assets/examples/product-details.ts) only when the task needs these behaviors.

## Testing forms

Assert what a user or consumer observes: field errors, a blocked invalid or duplicate submit, the normalized payload, failed and successful submit feedback, and navigation when relevant. Cover each validator added rather than checking that it is registered.
