import { Injectable, computed, effect, signal } from '@angular/core';

// Clé de stockage dans le localStorage
const STORAGE_KEY = 'eventticket.favorites';

// Service de gestion des événements favoris
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  // Liste des identifiants favoris
  readonly ids = signal<string[]>(this.load());
  // Nombre total de favoris
  readonly count = computed(() => this.ids().length);

  // Sauvegarde automatique des favoris dans le localStorage
  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids()));
      } catch {
      }
    });
  }

  // Vérifie si un événement est en favori
  has(id: string): boolean {
    return this.ids().includes(id);
  }

  // Ajoute ou retire un événement des favoris
  toggle(id: string): void {
    this.ids.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  // Charge les favoris depuis le localStorage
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
