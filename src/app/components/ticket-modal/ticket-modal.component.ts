import { Component, EventEmitter, HostListener, Input, OnInit, Output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import QRCode from 'qrcode';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { downloadIcs, shareEvent } from '../../utils/calendar';

/**
 * E-BILLET en plein écran : QR code (librairie « qrcode »), ajout au calendrier et partage.
 * Se ferme par la croix, un clic sur le fond ou la touche Échap (@HostListener).
 */
@Component({
  selector: 'app-ticket-modal',
  standalone: true,
  imports: [DatePipe, CurrencyTndPipe],
  template: `
    <div class="fixed inset-0 z-[60] overflow-y-auto" role="dialog" aria-modal="true" [attr.aria-label]="'E-billet ' + event.title">
      <div class="fixed inset-0 bg-navy-950/70 backdrop-blur-sm animate-fade-up" (click)="closed.emit()"></div>

      <div class="pointer-events-none relative flex min-h-full items-center justify-center px-4 pb-8 pt-20">
      <div class="pointer-events-auto relative w-full max-w-sm animate-fade-up">
        <button type="button" (click)="closed.emit()" aria-label="Fermer"
          class="absolute -top-12 right-0 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>

        @if (celebrate) {
          <p class="mb-4 text-center font-display text-lg font-semibold text-white">🎉 Réservation confirmée !</p>
        }

        <!-- Billet -->
        <div class="overflow-hidden rounded-[1.75rem] bg-white shadow-2xl">
          <div class="relative h-36 overflow-hidden bg-navy-900">
            <img [src]="event.image" [alt]="" class="h-full w-full object-cover opacity-60" />
            <div class="absolute inset-0 bg-gradient-to-t from-navy-950 to-transparent"></div>
            <img src="logo-light.png" alt="EventTicket" class="absolute left-5 top-4 h-5 w-auto" />
            <div class="absolute inset-x-5 bottom-4 text-white">
              <p class="eyebrow text-brand-200">{{ event.category }}</p>
              <h2 class="mt-1 text-xl font-bold leading-tight">{{ event.title }}</h2>
            </div>
          </div>

          <dl class="grid grid-cols-2 gap-x-4 gap-y-3 p-5 text-sm">
            <div>
              <dt class="eyebrow text-navy-400">Date</dt>
              <dd class="mt-0.5 font-semibold capitalize text-navy-900">{{ event.date | date: 'EEE d MMM yyyy' }}</dd>
            </div>
            <div>
              <dt class="eyebrow text-navy-400">Heure</dt>
              <dd class="mt-0.5 font-semibold text-navy-900">{{ event.time || '—' }}</dd>
            </div>
            <div class="col-span-2">
              <dt class="eyebrow text-navy-400">Lieu</dt>
              <dd class="mt-0.5 font-semibold text-navy-900">{{ event.venue }}</dd>
            </div>
            <div>
              <dt class="eyebrow text-navy-400">Titulaire</dt>
              <dd class="mt-0.5 truncate font-semibold text-navy-900">{{ reservation.customerName }}</dd>
            </div>
            <div>
              <dt class="eyebrow text-navy-400">Total</dt>
              <dd class="mt-0.5 font-semibold text-navy-900">{{ reservation.totalPrice | currencyTnd }}</dd>
            </div>
            <div class="col-span-2">
              <dt class="eyebrow text-navy-400">Places</dt>
              <dd class="mt-1.5 flex flex-wrap gap-1.5">
                @for (seat of reservation.seats; track seat) {
                  <span class="rounded-lg bg-brand-600 px-2.5 py-1 font-display text-xs font-bold text-white">{{ seat }}</span>
                }
              </dd>
            </div>
          </dl>

          <!-- Ligne de découpe -->
          <div class="relative mx-5 border-t-2 border-dashed border-navy-100">
            <span class="absolute -left-8 -top-3.5 h-7 w-7 rounded-full bg-navy-950/70"></span>
            <span class="absolute -right-8 -top-3.5 h-7 w-7 rounded-full bg-navy-950/70"></span>
          </div>

          <div class="flex flex-col items-center p-5">
            @if (qr()) {
              <img [src]="qr()" alt="QR code du billet" class="h-40 w-40" />
            } @else {
              <div class="h-40 w-40 animate-pulse rounded-xl bg-navy-100"></div>
            }
            <p class="mt-2 font-mono text-xs tracking-[0.3em] text-navy-400">{{ code }}</p>
            <p class="mt-1 text-[11px] text-navy-400">Présentez ce code à l'entrée</p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2">
          <button type="button" (click)="addToCalendar()"
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4" /></svg>
            Calendrier
          </button>
          <button type="button" (click)="share()"
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>
            {{ shareLabel() }}
          </button>
        </div>
      </div>
      </div>
    </div>
  `
})
export class TicketModalComponent implements OnInit {
  @Input({ required: true }) event!: EventItem;
  @Input({ required: true }) reservation!: Reservation;
  @Input() celebrate = false;
  @Output() closed = new EventEmitter<void>();

  readonly qr = signal<string>('');
  readonly shareLabel = signal('Partager');
  code = '';

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  /** Génère le QR code : il contient les identifiants de la réservation, de l'événement et les places. */
  ngOnInit(): void {
    this.code = `ET-${(this.reservation.id ?? '').toUpperCase().slice(0, 8)}`;
    const payload = JSON.stringify({
      t: 'eventticket',
      r: this.reservation.id,
      e: this.event.id,
      s: this.reservation.seats
    });
    QRCode.toDataURL(payload, {
      margin: 1,
      width: 320,
      errorCorrectionLevel: 'M',
      color: { dark: '#021D48', light: '#FFFFFF' }
    })
      .then((url) => this.qr.set(url))
      .catch(() => this.qr.set(''));
  }

  // Télécharge l'événement au format .ics
  addToCalendar(): void {
    downloadIcs(this.event, this.reservation.seats);
  }

  // Partage l'événement ou copie son lien
  async share(): Promise<void> {
    if ((await shareEvent(this.event)) === 'copied') {
      this.shareLabel.set('Lien copié !');
      setTimeout(() => this.shareLabel.set('Partager'), 2000);
    }
  }
}
