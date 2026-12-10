import { Pipe, PipeTransform } from '@angular/core';

// Formate un montant en dinars tunisiens (TND)
@Pipe({
  name: 'currencyTnd',
  standalone: true
})
export class CurrencyTndPipe implements PipeTransform {
  // Convertit un nombre en chaîne formatée TND
  transform(value: number | null | undefined): string {
    if (value == null) return '0 TND';
    return `${value.toFixed(0)} TND`;
  }
}
