import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { EventCardComponent } from '../event-card/event-card.component';

interface TicketView {
  reservation: Reservation;
  event: EventItem;
}

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [RouterLink, FormsModule, EventCardComponent],
  templateUrl: './my-tickets.component.html'
})
export class MyTicketsComponent implements OnInit {
  tickets = signal<TicketView[]>([]);
  searchTerm = '';
  selectedCategory = 'Tous';
  categories = ['Tous', 'Concert', 'Conférence', 'Sport', 'Théâtre'];
  loading = signal(true);

  constructor(private eventService: EventService, private bookingService: BookingService) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    forkJoin({
      reservations: this.eventService.getReservations(),
      events: this.eventService.getEvents()
    }).subscribe({
      next: ({ reservations, events }) => {
        const mapped = reservations.map((res) => {
          const matchedEvent = events.find((e) => e.id === res.eventId);
          const fallbackEvent: EventItem = {
            id: res.eventId,
            title: res.eventTitle,
            category: 'Concert',
            date: res.eventDate,
            time: '',
            venue: 'Tunisie',
            price: res.totalPrice,
            totalSeats: 24,
            bookedSeats: res.seats,
            image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&q=80',
            description: ''
          };
          return { reservation: res, event: matchedEvent ?? fallbackEvent };
        });

        this.tickets.set(mapped);
        this.bookingService.setReservationCount(mapped.length);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  get filteredTickets(): TicketView[] {
    return this.tickets().filter((t) => {
      const matchesCategory = this.selectedCategory === 'Tous' || t.event.category === this.selectedCategory;
      const matchesSearch = t.event.title.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }

  cancelReservation(id: string): void {
    this.eventService.deleteReservation(id).subscribe({
      next: () => {
        const updated = this.tickets().filter((t) => t.reservation.id !== id);
        this.tickets.set(updated);
        this.bookingService.setReservationCount(updated.length);
      }
    });
  }
}
