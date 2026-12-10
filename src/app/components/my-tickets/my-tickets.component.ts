import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { EventCardComponent } from '../event-card/event-card.component';
import { TicketModalComponent } from '../ticket-modal/ticket-modal.component';
import { ConfettiComponent } from '../confetti/confetti.component';
import { FilterHeaderComponent, matchesEventFilter } from '../filter-header/filter-header.component';

interface TicketView {
  reservation: Reservation;
  event: EventItem;
}

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [RouterLink, EventCardComponent, FilterHeaderComponent, TicketModalComponent, ConfettiComponent],
  templateUrl: './my-tickets.component.html'
})
export class MyTicketsComponent implements OnInit {
  tickets = signal<TicketView[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('Tous');
  loading = signal(true);
  openTicket = signal<TicketView | null>(null);
  celebrate = signal(false);
  confetti = signal(false);

  filteredTickets = computed(() =>
    this.tickets().filter((t) => matchesEventFilter(t.event, this.selectedCategory(), this.searchTerm()))
  );

  totalSeats = computed(() =>
    this.filteredTickets().reduce((sum, t) => sum + t.reservation.seats.length, 0)
  );

  constructor(
    private eventService: EventService,
    private bookingService: BookingService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  showTicket(ticket: TicketView): void {
    this.openTicket.set(ticket);
  }

  closeTicket(): void {
    this.openTicket.set(null);
    this.celebrate.set(false);
  }

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    forkJoin({
      reservations: this.eventService.getReservations(),
      events: this.eventService.getEvents()
    }).subscribe({
      next: ({ reservations, events }) => {
        const mapped = reservations.map((reservation) => ({
          reservation,
          event: events.find((e) => e.id === reservation.eventId) ?? this.buildFallbackEvent(reservation)
        }));

        this.tickets.set(mapped);
        this.bookingService.setReservationCount(mapped.length);
        this.loading.set(false);
        this.celebrateNewBooking(mapped);
      },
      error: () => {
        this.loading.set(false);
      }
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

  /** After a booking, the detail page redirects here with ?nouveau=<id>: open that ticket with confetti. */
  private celebrateNewBooking(tickets: TicketView[]): void {
    const newId = this.route.snapshot.queryParamMap.get('nouveau');
    if (!newId) return;
    const fresh = tickets.find((t) => t.reservation.id === newId);
    if (fresh) {
      this.celebrate.set(true);
      this.confetti.set(true);
      this.openTicket.set(fresh);
      setTimeout(() => this.confetti.set(false), 4500);
    }
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  private buildFallbackEvent(res: Reservation): EventItem {
    return {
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
  }
}
