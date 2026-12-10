import { FormControl } from '@angular/forms';
import { fullNameValidator } from './name.validator';

// Tests du validateur personnalisé : on l'applique à un FormControl isolé.
describe('fullNameValidator', () => {
  const check = (value: string) => fullNameValidator(new FormControl(value));

  it('accepte un prénom et un nom, accents compris', () => {
    expect(check('Elyes Sallem')).toBeNull();
    expect(check('Hélène Ben Ammar')).toBeNull();
  });

  it('refuse un seul mot, des chiffres ou des initiales', () => {
    expect(check('Elyes')).toEqual({ fullName: true });
    expect(check('Elyes 2024')).toEqual({ fullName: true });
    expect(check('E S')).toEqual({ fullName: true });
  });

  it('laisse un champ vide au validateur required', () => {
    expect(check('')).toBeNull();
  });
});
