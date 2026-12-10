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

// Critères de tri disponibles
export type SortKey = 'date' | 'price-asc' | 'price-desc' | 'popular';

// Options affichées dans le sélecteur de tri
export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'date', label: 'Date la plus proche' },
  { value: 'popular', label: 'Les plus populaires' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' }
];

// Calcule le taux de remplissage d'un événement
const fillRate = (ev: EventItem) => (ev.totalSeats ? ev.bookedSeats.length / ev.totalSeats : 0);

// Page d'accueil listant les événements
@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [DatePipe, CurrencyTndPipe, EventCardComponent, CountdownComponent, FilterHeaderComponent],
  templateUrl: './event-list.component.html'
})
export class EventListComponent implements OnInit {
  // Liste brute des événements
  events = signal<EventItem[]>([]);
  // Texte de recherche
  searchTerm = signal('');
  // Catégorie sélectionnée
  selectedCategory = signal('Tous');
  // Critère de tri actif
  sortKey = signal<SortKey>('date');
  // Filtre favoris uniquement
  favoritesOnly = signal(false);
  // État de chargement
  loading = signal(true);
  // Message d'erreur éventuel
  error = signal('');

  // Options de tri exposées au template
  readonly sortOptions = SORT_OPTIONS;

  // Liste filtrée et triée automatiquement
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

  // Prochain événement à venir mis en avant
  spotlight = computed(() => {
    if (this.searchTerm() || this.selectedCategory() !== 'Tous' || this.favoritesOnly()) return null;
    const now = Date.now();
    return (
      [...this.events()]
        .filter((ev) => new Date(`${ev.date}T${ev.time || '00:00'}:00`).getTime() > now)
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0] ?? null
    );
  });

  // Injecte les services et le routeur
  constructor(
    private eventService: EventService,
    private router: Router,
    public favorites: FavoritesService
  ) {}

  // Charge les événements au démarrage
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

  // Met à jour le critère de tri
  onSortChange(value: string): void {
    this.sortKey.set(value as SortKey);
  }

  // Ouvre la page détail d'un événement
  goToEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }
}
