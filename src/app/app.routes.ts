import { Routes } from '@angular/router';
import { EventListComponent } from './components/event-list/event-list.component';
import { eventResolver } from './services/event.resolver';

/**
 * Les routes de l'application.
 *
 * - La page d'accueil (/events) est chargée tout de suite : c'est la première vue.
 * - Les autres pages sont en LAZY LOADING avec `loadComponent` : leur code
 *   n'est téléchargé qu'à la première visite, ce qui allège le démarrage.
 * - La page détail utilise un RESOLVER qui charge l'événement avant l'affichage.
 * - La route joker `**` doit rester en dernier : elle attrape les URL inconnues.
 */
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
