import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { EventItem } from '../models/event.model';
import { EventService } from './event.service';

/**
 * RESOLVER de la page détail.
 *
 * Le routeur l'exécute AVANT d'afficher la page : il charge l'événement dont
 * l'id est dans l'URL (/events/:id). La page s'ouvre donc avec ses données
 * déjà prêtes. En cas d'erreur (id inconnu, API arrêtée), il renvoie `null`
 * et la page affiche « Événement introuvable » au lieu de rester bloquée.
 */
export const eventResolver: ResolveFn<EventItem | null> = (route) => {
  const id = route.paramMap.get('id') ?? '';
  return inject(EventService)
    .getEventById(id)
    .pipe(catchError(() => of(null)));
};
