import { Pipe, PipeTransform } from '@angular/core';

/**
 * PIPE PERSONNALISÉ : transforme une date en texte relatif.
 * Utilisation : {{ event.date | daysUntil }} affiche « Demain », « Dans 5 jours »...
 * Les heures sont remises à zéro pour ne comparer que les jours.
 */
@Pipe({
  name: 'daysUntil',
  standalone: true
})
export class DaysUntilPipe implements PipeTransform {
  transform(dateStr: string): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Passé';
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return 'Demain';
    return `Dans ${diffDays} jours`;
  }
}
