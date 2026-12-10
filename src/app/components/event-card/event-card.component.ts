import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { DaysUntilPipe } from '../../pipes/days-until.pipe';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [DatePipe, CurrencyTndPipe, DaysUntilPipe],
  templateUrl: './event-card.component.html'
})
export class EventCardComponent {
  @Input() event!: EventItem;
  @Input() reservation?: Reservation;
  @Output() selectEvent = new EventEmitter<string>();
  @Output() cancelTicket = new EventEmitter<string>();
  @Output() viewTicket = new EventEmitter<void>();

  private readonly favorites = inject(FavoritesService);

  get isFavorite(): boolean {
    return this.favorites.has(this.event.id);
  }

  get availableSeats(): number {
    return Math.max(0, this.event.totalSeats - this.event.bookedSeats.length);
  }

  get soldPercent(): number {
    if (!this.event.totalSeats) return 0;
    return Math.round((this.event.bookedSeats.length / this.event.totalSeats) * 100);
  }

  toggleFavorite(e: MouseEvent): void {
    e.stopPropagation();
    this.favorites.toggle(this.event.id);
  }

  onBook(): void {
    this.selectEvent.emit(this.event.id);
  }

  onCancel(): void {
    if (this.reservation?.id) {
      this.cancelTicket.emit(this.reservation.id);
    }
  }
}
