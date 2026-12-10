import { Component, OnInit, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { EventItem } from '../../models/event.model';
import { EventService } from '../../services/event.service';
import { FavoritesService } from '../../services/favorites.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { EventCardComponent } from '../event-card/event-card.component';
import { CountdownComponent } from '../countdown/countdown.component';
import { FilterHeaderComponent, matchesEventFilter } from '../filter-header/filter-header.component';

/** Les critères de tri proposés dans le menu déroulant. */
export type SortKey = 'date' | 'price-asc' | 'price-desc' | 'popular';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'date', label: 'Date la plus proche' },
  { value: 'popular', label: 'Les plus populaires' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' }
];

/** Taux de remplissage d'un événement, entre 0 et 1 (sert au tri « popularité »). */
const fillRate = (ev: EventItem) => (ev.totalSeats ? ev.bookedSeats.length / ev.totalSeats : 0);

/**
 * PAGE D'ACCUEIL (/events).
 * Charge les événements depuis json-server et les garde dans des signals.
 * Affiche : le bandeau « Prochain événement », la barre d'outils (favoris, tri)
 * et la grille de cartes <app-event-card>.
 */
@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [DatePipe, CurrencyTndPipe, EventCardComponent, CountdownComponent, FilterHeaderComponent],
  templateUrl: './event-list.component.html'
})
export class EventListComponent implements OnInit {
  events = signal<EventItem[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('Tous');
  sortKey = signal<SortKey>('date');
  favoritesOnly = signal(false);
  loading = signal(true);
  error = signal('');

  readonly sortOptions = SORT_OPTIONS;

  /**
   * Liste affichée = filtre (catégorie + recherche + favoris) puis tri.
   * C'est un `computed` : il se recalcule tout seul quand un des signals lus change.
   */
  filteredEvents = computed(() => {
    const favs = this.favorites.ids();
    const list = this.events().filter(
      (ev) =>
        matchesEventFilter(ev, this.selectedCategory(), this.searchTerm()) &&
        (!this.favoritesOnly() || favs.includes(ev.id))
    );
    const sorters: Record<SortKey, (a: EventItem, b: EventItem) => number> = {
      date: (a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
      popular: (a, b) => fillRate(b) - fillRate(a),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price
    };
    return [...list].sort(sorters[this.sortKey()]);
  });

  /** Le prochain événement à venir, mis en avant dans le bandeau (caché dès qu'un filtre est actif). */
  spotlight = computed(() => {
    if (this.searchTerm() || this.selectedCategory() !== 'Tous' || this.favoritesOnly()) return null;
    const now = Date.now();
    return (
      [...this.events()]
        .filter((ev) => new Date(`${ev.date}T${ev.time || '00:00'}:00`).getTime() > now)
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0] ?? null
    );
  });

  constructor(
    private eventService: EventService,
    private router: Router,
    public favorites: FavoritesService
  ) {}

  /** Au chargement de la page : GET /events, puis gestion du succès et de l'erreur. */
  ngOnInit(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les événements. Vérifiez que json-server est lancé.');
        this.loading.set(false);
      }
    });
  }

  onSortChange(value: string): void {
    this.sortKey.set(value as SortKey);
  }

  goToEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }
}
