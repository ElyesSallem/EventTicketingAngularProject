import { Injectable, computed, effect, signal } from '@angular/core';

const STORAGE_KEY = 'eventticket.favorites';

/**
 * SERVICE DES FAVORIS, enregistrés dans le localStorage du navigateur.
 * - ids : signal contenant les id des événements favoris ;
 * - count : computed, recalculé automatiquement ;
 * - effect() : sauvegarde à chaque changement.
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly ids = signal<string[]>(this.load());
  readonly count = computed(() => this.ids().length);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids()));
      } catch {
        /* stockage indisponible (navigation privée) : on garde les favoris en mémoire seulement */
      }
    });
  }

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  toggle(id: string): void {
    this.ids.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  /** Relit les favoris enregistrés, en ignorant une valeur corrompue. */
  private load(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
}
