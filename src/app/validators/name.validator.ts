import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * VALIDATEUR PERSONNALISÉ : le nom doit contenir un prénom ET un nom.
 *
 * Un validateur est une simple fonction : elle reçoit le contrôle du formulaire
 * et renvoie `null` si la valeur est valide, ou un objet d'erreur sinon.
 * Ici, on exige au moins deux mots de 2 lettres minimum, composés uniquement
 * de lettres (accents compris), d'espaces, d'apostrophes ou de tirets.
 */
export const fullNameValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  // Champ vide : on laisse `Validators.required` afficher son propre message.
  if (!value) return null;

  const onlyLetters = /^[\p{L}' -]+$/u.test(value);
  const words = value.split(/\s+/).filter((w) => w.replace(/['-]/g, '').length >= 2);

  return onlyLetters && words.length >= 2 ? null : { fullName: true };
};
