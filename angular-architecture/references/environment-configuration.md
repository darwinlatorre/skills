# Environment Configuration

## Use one canonical import

- Import configuration only through `environment.ts` (or the project's existing equivalent canonical entry point).
- Never import `environment.development`, `environment.production`, or another environment-specific variant from application code.
- Let Angular CLI configuration select the replacement. Do not select environments through scattered application conditionals.

```ts
// Wrong: pins development configuration in every build.
import { environment } from '../../../environments/environment.development';

// Correct: participates in configured file replacements.
import { environment } from '../../../environments/environment';
```

## Keep a typed contract

Use this structure for the agreed build-time pattern:

```text
src/environments/
  environment.ts
  environment.development.ts
  environment.interface.ts
```

Use the [environment contract template](../assets/environment/environment.interface.ts) and [canonical environment template](../assets/environment/environment.ts) as starting points for the corresponding files under `src/environments/`.

Apply the same contract in `environment.development.ts`, using its appropriate public configuration. Example URLs are placeholders, not deployment destinations. Add properties only when required; do not invent flags or credentials.

## Respect build selection

- Inspect `angular.json`, package scripts, and existing configuration before editing replacements.
- In the agreed pattern, `environment.ts` contains production configuration and development replaces it with `environment.development.ts`.
- Merge the entries from the [development replacement fragment](../assets/environment/development-file-replacements.json) into the development build configuration's `fileReplacements` array. Do not overwrite other build options or replacement entries; the fragment is not a complete `angular.json`.

- Verify serve targets point to the corresponding build configurations.
- When build defaults to production and serve defaults to development, `ng build` uses the canonical production file and `ng serve` uses the development replacement. Do not assume those defaults without checking.
- Do not add `environment.production.ts` solely for symmetry. Preserve an existing explicit production replacement when the project uses one.

## Treat browser configuration as public

- Never include passwords, private keys, server credentials, or secrets in frontend environments, `.env` files used to generate frontend configuration, or runtime configuration sent to the browser.
- Commit safe public configuration or sanitized examples. Ignore machine-specific overrides when used, and document their setup.
- Do not ignore all environment files automatically; builds need reproducible inputs.
- Do not assume Angular loads `.env` automatically. Inspect and document any existing generation or injection mechanism before relying on it.
- Keep build-time replacements for the current pattern. Consider runtime configuration only for a concrete requirement such as deploying the same compiled artifact to multiple environments; agree on that change rather than introducing it silently.

## Verification

1. Search application imports for direct environment-variant references; fix all in-scope consumers, including services and pipes.
2. Check every configuration implements the same typed contract.
3. Verify development and production builds and their selected public values locally without printing sensitive values. A successful compile alone does not prove the selected endpoint.
4. If both public endpoint values are identical, do not claim value-based evidence of replacement; inspect the configured replacement and state that limitation.
5. Verify the applicable serve-to-build mapping and configuration setup documentation. Report checks that were not executable.
