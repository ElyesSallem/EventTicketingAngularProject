import { Component, DestroyRef, Input, OnInit, computed, inject, signal } from '@angular/core';

/**
 * COMPTE À REBOURS en direct (jours, heures, minutes, secondes).
 * Le signal `now` est mis à jour chaque seconde par un setInterval ;
 * tout le reste est calculé avec des `computed`.
 */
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
  @Input({ required: true }) date!: string;
  @Input() time = '00:00';
  @Input() variant: 'dark' | 'light' = 'dark';

  private readonly now = signal(Date.now());
  private readonly destroyRef = inject(DestroyRef);

  private target = 0;

  readonly remaining = computed(() => Math.max(0, this.target - this.now()));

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

  readonly label = computed(() => {
    const [d, h, m] = this.parts();
    return `Début dans ${+d.value} jours, ${+h.value} heures et ${+m.value} minutes`;
  });

  ngOnInit(): void {
    this.target = new Date(`${this.date}T${this.time || '00:00'}:00`).getTime();
    this.now.set(Date.now());
    // DestroyRef : on arrête le minuteur quand le composant disparaît (pas de fuite mémoire).
    const id = setInterval(() => this.now.set(Date.now()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }
}
