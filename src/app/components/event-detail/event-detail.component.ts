import { Component, OnDestroy, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { SeatMapComponent } from '../seat-map/seat-map.component';
import { BookingFormComponent } from '../booking-form/booking-form.component';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, SeatMapComponent, BookingFormComponent],
  templateUrl: './event-detail.component.html'
})
export class EventDetailComponent implements OnInit, OnDestroy {
  event: EventItem | null = null;
  loading = true;
  submitting = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    public bookingService: BookingService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.eventService.getEventById(id).subscribe({
        next: (data) => {
          this.event = data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.bookingService.clearSeats();
  }

  onSeatToggled(seat: string): void {
    this.bookingService.toggleSeat(seat);
  }

  onBookingSubmitted(customer: { name: string; email: string; phone: string }): void {
    if (!this.event) return;
    this.submitting = true;
    const seats = this.bookingService.selectedSeats();
    const updatedBookedSeats = [...this.event.bookedSeats, ...seats];

    const reservation: Reservation = {
      eventId: this.event.id,
      eventTitle: this.event.title,
      eventDate: this.event.date,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      seats,
      totalPrice: seats.length * this.event.price,
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.eventService
      .createReservation(reservation)
      .pipe(switchMap(() => this.eventService.updateEventSeats(this.event!.id, updatedBookedSeats)))
      .subscribe({
        next: () => {
          this.bookingService.clearSeats();
          this.submitting = false;
          this.router.navigate(['/my-tickets']);
        },
        error: () => {
          this.submitting = false;
        }
      });
  }
}
