import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { EventItem } from '../models/event.model';
import { EventService } from './event.service';

// Charge l'événement avant l'ouverture de la page détail
export const eventResolver: ResolveFn<EventItem | null> = (route) => {
  const id = route.paramMap.get('id') ?? '';
  return inject(EventService)
    .getEventById(id)
    .pipe(catchError(() => of(null)));
};
