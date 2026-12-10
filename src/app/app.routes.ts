import { Routes } from '@angular/router';
import { EventListComponent } from './components/event-list/event-list.component';
import { eventResolver } from './services/event.resolver';

// Définition des routes de l'application
export const routes: Routes = [
  { path: '', redirectTo: '/events', pathMatch: 'full' },
  { path: 'events', component: EventListComponent, title: 'EventTicket · Événements' },
  {
    path: 'events/:id',
    loadComponent: () =>
      import('./components/event-detail/event-detail.component').then((m) => m.EventDetailComponent),
    resolve: { event: eventResolver },
    title: 'EventTicket · Réservation'
  },
  {
    path: 'my-tickets',
    loadComponent: () =>
      import('./components/my-tickets/my-tickets.component').then((m) => m.MyTicketsComponent),
    title: 'EventTicket · Mes billets'
  },
  {
    path: '**',
    loadComponent: () =>
      import('./components/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'EventTicket · Page introuvable'
  }
];
