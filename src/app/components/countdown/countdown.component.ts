import { Component, DestroyRef, Input, OnInit, computed, inject, signal } from '@angular/core';

// Compte à rebours en direct jusqu'à la date de l'événement
@Component({
  selector: 'app-countdown',
  standalone: true,
  template: `
    @if (remaining() > 0) {
      <div class="flex items-center gap-2" role="timer" [attr.aria-label]="label()">
        @for (unit of parts(); track unit.label; let last = $last) {
          <div
            class="min-w-[3.75rem] rounded-2xl px-2 py-2.5 text-center"
            [class]="variant === 'dark' ? 'bg-white/10 ring-1 ring-white/15 backdrop-blur' : 'bg-navy-50 ring-1 ring-navy-100'"
          >
            <div class="font-display text-2xl font-bold tabular-nums leading-none" [class.text-navy-900]="variant === 'light'">
              {{ unit.value }}
            </div>
            <div class="mt-1 text-[10px] font-bold uppercase tracking-widest"
              [class]="variant === 'dark' ? 'text-navy-200' : 'text-navy-400'">
              {{ unit.label }}
            </div>
          </div>
          @if (!last) {
            <span class="font-display text-lg font-bold" [class]="variant === 'dark' ? 'text-white/40' : 'text-navy-200'">:</span>
          }
        }
      </div>
    } @else {
      <span class="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1.5 text-sm font-semibold text-emerald-500">
        <span class="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span>
        C'est maintenant !
      </span>
    }
  `
})
export class CountdownComponent implements OnInit {
  // Date cible de l'événement
  @Input({ required: true }) date!: string;
  // Heure cible de l'événement
  @Input() time = '00:00';
  // Thème visuel du compteur
  @Input() variant: 'dark' | 'light' = 'dark';

  // Horodatage courant mis à jour chaque seconde
  private readonly now = signal(Date.now());
  // Référence pour nettoyer l'intervalle à la destruction
  private readonly destroyRef = inject(DestroyRef);

  // Horodatage cible en millisecondes
  private target = 0;

  // Temps restant en millisecondes
  readonly remaining = computed(() => Math.max(0, this.target - this.now()));

  // Découpe le temps restant en jours, heures, minutes et secondes
  readonly parts = computed(() => {
    const s = Math.floor(this.remaining() / 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return [
      { label: 'Jours', value: pad(Math.floor(s / 86400)) },
      { label: 'Heures', value: pad(Math.floor((s % 86400) / 3600)) },
      { label: 'Min', value: pad(Math.floor((s % 3600) / 60)) },
      { label: 'Sec', value: pad(s % 60) }
    ];
  });

  // Libellé d'accessibilité du compteur
  readonly label = computed(() => {
    const [d, h, m] = this.parts();
    return `Début dans ${+d.value} jours, ${+h.value} heures et ${+m.value} minutes`;
  });

  // Initialise la cible et démarre le minuteur chaque seconde
  ngOnInit(): void {
    this.target = new Date(`${this.date}T${this.time || '00:00'}:00`).getTime();
    this.now.set(Date.now());
    const id = setInterval(() => this.now.set(Date.now()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }
}
