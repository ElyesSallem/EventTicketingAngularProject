import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => localStorage.clear());

  it('ajoute puis retire un favori et met à jour le compteur', () => {
    const favorites = TestBed.inject(FavoritesService);
    favorites.toggle('1');
    expect(favorites.has('1')).toBe(true);
    expect(favorites.count()).toBe(1);

    favorites.toggle('1');
    expect(favorites.has('1')).toBe(false);
    expect(favorites.count()).toBe(0);
  });

  it('enregistre les favoris dans le localStorage', () => {
    const favorites = TestBed.inject(FavoritesService);
    favorites.toggle('2');
    TestBed.tick(); // exécute l'effect() qui sauvegarde
    expect(JSON.parse(localStorage.getItem('eventticket.favorites') ?? '[]')).toEqual(['2']);
  });
});
