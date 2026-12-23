---
name: angular-forms
description: "Trigger: Angular forms, Reactive Forms, Signal Forms, validators, form errors. Keep input, validation, and submit feedback in the owning component."
license: Apache-2.0
metadata:
  author: "darwinlatorre_"
  version: "1.1.0"
---

# Angular Forms

## Activation Contract

Use for Angular form state, validation, field errors, and submission. Follow the installed Angular version and the project's existing forms strategy.

## Hard Rules

- Keep the form model, submit handler, and feedback in the owning component. Import `ReactiveFormsModule` locally when using Reactive Forms.
- Keep validators pure and use shared error rendering for recurring field errors.
- Mark controls touched and stop invalid or duplicate submissions. Normalize the typed payload once.
- Abort a pending save when the user leaves, and do not navigate or notify afterwards.
- Render pending and failure states; show success only after submission succeeds. Delegate execution to the owner in the table below.

## Decision Gates

| Need | Read |
| --- | --- |
| Form setup, validation, submission, error rendering | Start with [one field and one submit](assets/examples/minimal-submit.md); read [forms guidance](references/forms-and-validation.md) for edge cases. |
| Business data write | Use the feature's `injectMutation` options from [Data Access](../angular-data-access/SKILL.md). |
| Sign-in or other session action | Call the session service from [Auth](../angular-auth/SKILL.md), not `injectMutation`. |

## Execution Steps

1. Check the existing form strategy and data contract; do not migrate forms incidentally.
2. Add controls and rules, then wire error display and submission.
3. Test invalid, pending, failed, abandoned, and successful submits through the component.

## Output Contract

Report validations, payload changes, error behavior, and observed submit checks.

## References

- [Example index](assets/examples/README.md) — use the full form only for uploads or multi-field editing.
