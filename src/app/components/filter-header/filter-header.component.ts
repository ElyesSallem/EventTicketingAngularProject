import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventItem } from '../../models/event.model';

// Catégories de filtrage disponibles
export const EVENT_CATEGORIES = ['Tous', 'Concert', 'Conférence', 'Sport', 'Théâtre'];

// Vérifie si un événement correspond à la catégorie et à la recherche
export function matchesEventFilter(
  event: Pick<EventItem, 'title' | 'category'>,
  category: string,
  searchTerm: string
): boolean {
  const matchesCategory = category === 'Tous' || event.category === category;
  const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
  return matchesCategory && matchesSearch;
}

// Bandeau de recherche et de filtrage par catégorie
@Component({
  selector: 'app-filter-header',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="relative mb-10 overflow-hidden rounded-[2rem] bg-navy-900 px-6 py-10 text-white shadow-card md:px-12 md:py-14">
      <div class="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl"></div>
      <div class="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl"></div>
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.07]"
        style="background-image: linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px); background-size: 44px 44px; mask-image: radial-gradient(ellipse at 70% 30%, black, transparent 70%);"
      ></div>

      <div class="relative">
        <span class="eyebrow inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-brand-200">
          <span class="h-1.5 w-1.5 rounded-full bg-accent-400"></span>
          {{ badge }}
        </span>
        <h1 class="mt-5 max-w-2xl text-4xl font-bold leading-[1.1] md:text-5xl">{{ title }}</h1>
        <p class="mt-3 max-w-xl text-base text-navy-200">{{ subtitle }}</p>

        <div class="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label class="relative block w-full lg:max-w-md">
            <span class="sr-only">{{ searchPlaceholder }}</span>
            <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              [ngModel]="searchTerm"
              (ngModelChange)="searchTermChange.emit($event)"
              [placeholder]="searchPlaceholder"
              class="w-full rounded-2xl border border-white/10 bg-white py-3.5 pl-12 pr-4 text-sm text-navy-900 placeholder-navy-400 shadow-lg focus:outline-none focus:ring-4 focus:ring-brand-500/40"
            />
          </label>

          <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
            @for (cat of categories; track cat) {
              <button
                type="button"
                (click)="selectedCategoryChange.emit(cat)"
                [attr.aria-pressed]="selectedCategory === cat"
                [class]="selectedCategory === cat
                  ? 'bg-brand-600 border-brand-500 text-white shadow-glow'
                  : 'bg-white/5 border-white/10 text-navy-100 hover:bg-white/10 hover:text-white'"
                class="cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition"
              >
                {{ cat }}
              </button>
            }
          </div>
        </div>
      </div>
    </section>
  `
})
export class FilterHeaderComponent {
  // Badge affiché en haut du bandeau
  @Input({ required: true }) badge!: string;
  // Titre principal
  @Input({ required: true }) title!: string;
  // Sous-titre descriptif
  @Input({ required: true }) subtitle!: string;
  // Texte indicatif du champ de recherche
  @Input() searchPlaceholder = 'Rechercher...';
  // Texte de recherche courant
  @Input() searchTerm = '';
  // Catégorie sélectionnée courante
  @Input() selectedCategory = 'Tous';

  // Émis lors de la saisie dans la recherche
  @Output() searchTermChange = new EventEmitter<string>();
  // Émis lors du clic sur une catégorie
  @Output() selectedCategoryChange = new EventEmitter<string>();

  // Liste des catégories affichées
  readonly categories = EVENT_CATEGORIES;
}
