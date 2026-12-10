import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Vérifie que le nom complet contient au moins deux mots de 2 lettres
export const fullNameValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) return null;

  const onlyLetters = /^[\p{L}' -]+$/u.test(value);
  const words = value.split(/\s+/).filter((w) => w.replace(/['-]/g, '').length >= 2);

  return onlyLetters && words.length >= 2 ? null : { fullName: true };
};
