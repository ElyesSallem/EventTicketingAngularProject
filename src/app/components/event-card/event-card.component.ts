import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe, NgClass, NgStyle, UpperCasePipe } from '@angular/common';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { DaysUntilPipe } from '../../pipes/days-until.pipe';
import { FavoritesService } from '../../services/favorites.service';

// Carte d'un événement ou d'un billet réservé
@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [DatePipe, NgClass, NgStyle, UpperCasePipe, CurrencyTndPipe, DaysUntilPipe],
  templateUrl: './event-card.component.html'
})
export class EventCardComponent {
  // Événement affiché
  @Input() event!: EventItem;
  // Réservation associée en mode billet
  @Input() reservation?: Reservation;
  // Émis lors du clic sur Réserver
  @Output() selectEvent = new EventEmitter<string>();
  // Émis lors du clic sur Annuler
  @Output() cancelTicket = new EventEmitter<string>();
  // Émis lors du clic sur Mon e-billet
  @Output() viewTicket = new EventEmitter<void>();

  // Service des favoris
  private readonly favorites = inject(FavoritesService);

  // Indique si l'événement est en favori
  get isFavorite(): boolean {
    return this.favorites.has(this.event.id);
  }

  // Calcule le nombre de places restantes
  get availableSeats(): number {
    return Math.max(0, this.event.totalSeats - this.event.bookedSeats.length);
  }

  // Calcule le pourcentage de places vendues
  get soldPercent(): number {
    if (!this.event.totalSeats) return 0;
    return Math.round((this.event.bookedSeats.length / this.event.totalSeats) * 100);
  }

  // Ajoute ou retire l'événement des favoris sans ouvrir la carte
  toggleFavorite(e: MouseEvent): void {
    e.stopPropagation();
    this.favorites.toggle(this.event.id);
  }

  // Émet l'identifiant de l'événement pour réserver
  onBook(): void {
    this.selectEvent.emit(this.event.id);
  }

  // Émet l'identifiant de la réservation pour annuler
  onCancel(): void {
    if (this.reservation?.id) {
      this.cancelTicket.emit(this.reservation.id);
    }
  }
}
