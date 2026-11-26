import { Component, OnInit } from '@angular/core';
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
  reservations: Reservation[] = [];
  loading = true;

  constructor(private eventService: EventService, private bookingService: BookingService) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.eventService.getReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.bookingService.setReservationCount(data.length);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  cancelReservation(id: string | undefined): void {
    if (!id) return;
    this.eventService.deleteReservation(id).subscribe({
      next: () => {
        this.reservations = this.reservations.filter((r) => r.id !== id);
        this.bookingService.setReservationCount(this.reservations.length);
      }
    });
  }
}
