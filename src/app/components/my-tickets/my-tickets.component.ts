import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe],
  templateUrl: './my-tickets.component.html'
})
export class MyTicketsComponent implements OnInit {
  reservations = signal<Reservation[]>([]);
  loading = signal(true);

  constructor(private eventService: EventService, private bookingService: BookingService) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.eventService.getReservations().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.bookingService.setReservationCount(data.length);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  cancelReservation(id: string | undefined): void {
    if (!id) return;
    this.eventService.deleteReservation(id).subscribe({
      next: () => {
        const updated = this.reservations().filter((r) => r.id !== id);
        this.reservations.set(updated);
        this.bookingService.setReservationCount(updated.length);
      }
    });
  }
}
