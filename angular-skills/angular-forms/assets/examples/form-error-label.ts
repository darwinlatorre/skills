// Example: one shared renderer for any control's error state.
// See references/forms-and-validation.md

import { Component, input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

import { FormUtils } from '../../utils/form-utils';

@Component({
  selector: 'app-form-error-label',
  imports: [],
  templateUrl: './form-error-label.html',
})
export class FormErrorLabel {
  control = input.required<AbstractControl>();

  get errorMessage(): string | null {
    const errors: ValidationErrors = this.control().errors ?? {};
    return this.control().touched && Object.keys(errors).length > 0
      ? FormUtils.getTextError(errors)
      : null;
  }
}
