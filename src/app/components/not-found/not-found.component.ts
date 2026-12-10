import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * PAGE 404, affichée par la route joker `**` pour toute URL inconnue.
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="mx-auto max-w-xl px-4 py-24 text-center">
      <img src="logo-mark.png" alt="" class="mx-auto h-20 w-20 opacity-90" />
      <p class="mt-6 font-display text-7xl font-bold tracking-tight text-navy-900">
        4<span class="text-brand-600">0</span>4
      </p>
      <h1 class="mt-3 text-xl font-semibold text-navy-900">Page introuvable</h1>
      <p class="mt-2 text-sm text-navy-500">Ce billet ne mène nulle part. L'URL demandée n'existe pas.</p>
      <a routerLink="/events" class="btn-primary mt-8">Retour aux événements</a>
    </div>
  `
})
export class NotFoundComponent {}
