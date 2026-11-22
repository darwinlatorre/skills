// Example: one home for patterns, error text, and validator factories.
// See references/forms-and-validation.md

import { AbstractControl, FormArray, FormGroup, ValidationErrors } from '@angular/forms';

export class FormUtils {
  static namePattern = '([a-zA-Z]+) ([a-zA-Z]+)';
  static emailPattern = '^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$';
  static notOnlySpacesPattern = '^[a-zA-Z0-9]+$';
  static slugPattern = '^[a-z0-9_]+(?:-[a-z0-9_]+)*$';

  static getTextError(errors: ValidationErrors): string | null {
    for (const key of Object.keys(errors)) {
      switch (key) {
        case 'required':
          return 'Este campo es requerido';
        case 'minlength':
          return `Mínimo de ${errors['minlength'].requiredLength} caracteres.`;
        case 'min':
          return `Valor mínimo de ${errors['min'].min}`;
        case 'email':
          return 'El valor ingresado no es un correo electrónico';
        case 'emailTaken':
          return 'El correo electrónico ya está siendo usado por otro usuario';
        case 'pattern':
          return errors['pattern'].requiredPattern === FormUtils.emailPattern
            ? 'El valor ingresado no luce como un correo electrónico'
            : 'Error de patrón contra expresión regular';
        default:
          return `Error de validación no controlado ${key}`;
      }
    }
    return null;
  }

  static isValidField(form: FormGroup, fieldName: string): boolean {
    const control = form.controls[fieldName];
    return !!control?.errors && !!control?.touched;
  }

  static getFieldError(form: FormGroup, fieldName: string): string | null {
    const control = form.controls[fieldName];
    if (!control) return null;
    return FormUtils.getTextError(control.errors ?? {});
  }

  static isValidFieldInArray(formArray: FormArray, index: number): boolean {
    const control = formArray.controls[index];
    return !!control?.errors && !!control?.touched;
  }

  static isFieldOneEqualFieldTwo(field1: string, field2: string) {
    return (group: AbstractControl) => {
      const first = group.get(field1)?.value;
      const second = group.get(field2)?.value;
      return first === second ? null : { passwordsNotEqual: true };
    };
  }

  static notStrider(control: AbstractControl): ValidationErrors | null {
    return control.value === 'strider' ? { noStrider: true } : null;
  }
}
