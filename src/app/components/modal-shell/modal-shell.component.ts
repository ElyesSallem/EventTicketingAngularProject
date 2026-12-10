import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

// Fenêtre modale réutilisable : fond, bouton fermer et touche Échap.
// Le contenu est fourni par le parent grâce à <ng-content> (projection de contenu).
@Component({
  selector: 'app-modal-shell',
  standalone: true,
  template: `
    <div class="fixed inset-0 z-[60] overflow-y-auto" role="dialog" aria-modal="true" [attr.aria-label]="label">
      <div class="fixed inset-0 bg-navy-950/70 backdrop-blur-sm animate-fade-up" (click)="closed.emit()"></div>

      <div class="pointer-events-none relative flex min-h-full items-center justify-center px-4 pb-8 pt-20">
        <div class="pointer-events-auto relative w-full max-w-sm animate-fade-up">
          <button type="button" (click)="closed.emit()" aria-label="Fermer"
            class="absolute -top-12 right-0 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>

          <!-- Emplacement nommé : seuls les éléments avec l'attribut modal-title arrivent ici -->
          <ng-content select="[modal-title]" />

          <!-- Emplacement par défaut : tout le reste du contenu projeté -->
          <ng-content />
        </div>
      </div>
    </div>
  `
})
export class ModalShellComponent {
  // Libellé lu par les lecteurs d'écran
  @Input({ required: true }) label!: string;
  // Prévient le parent qu'il faut fermer la fenêtre
  @Output() closed = new EventEmitter<void>();

  // Ferme la fenêtre avec la touche Échap
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }
}
