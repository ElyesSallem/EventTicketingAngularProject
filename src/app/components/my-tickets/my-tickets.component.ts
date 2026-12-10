import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { EventCardComponent } from '../event-card/event-card.component';
import { TicketModalComponent } from '../ticket-modal/ticket-modal.component';
import { ConfettiComponent } from '../confetti/confetti.component';
import { FilterHeaderComponent, matchesEventFilter } from '../filter-header/filter-header.component';

// Associe une réservation à son événement
interface TicketView {
  reservation: Reservation;
  event: EventItem;
}

// Page affichant les billets réservés
@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [RouterLink, EventCardComponent, FilterHeaderComponent, TicketModalComponent, ConfettiComponent],
  templateUrl: './my-tickets.component.html'
})
export class MyTicketsComponent implements OnInit {
  // Liste des billets chargés
  tickets = signal<TicketView[]>([]);
  // Texte de recherche
  searchTerm = signal('');
  // Catégorie sélectionnée
  selectedCategory = signal('Tous');
  // État de chargement
  loading = signal(true);
  // Billet ouvert dans la modale
  openTicket = signal<TicketView | null>(null);
  // Active le message de félicitations
  celebrate = signal(false);
  // Active l'animation de confettis
  confetti = signal(false);

  // Billets filtrés selon la recherche et la catégorie
  filteredTickets = computed(() =>
    this.tickets().filter((t) => matchesEventFilter(t.event, this.selectedCategory(), this.searchTerm()))
  );

  // Nombre total de places des billets filtrés
  totalSeats = computed(() =>
    this.filteredTickets().reduce((sum, t) => sum + t.reservation.seats.length, 0)
  );

  // Injecte les services, la route et le routeur
  constructor(
    private eventService: EventService,
    private bookingService: BookingService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  // Ouvre la modale d'un billet
  showTicket(ticket: TicketView): void {
    this.openTicket.set(ticket);
  }

  // Ferme la modale du billet
  closeTicket(): void {
    this.openTicket.set(null);
    this.celebrate.set(false);
  }

  // Charge les réservations au démarrage
  ngOnInit(): void {
    this.loadReservations();
  }

  // Charge les réservations et les événements en parallèle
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

  // Supprime la réservation et libère ses places
  cancelReservation(id: string): void {
    const ticket = this.tickets().find((t) => t.reservation.id === id);
    if (!ticket) return;
    const { eventId, seats } = ticket.reservation;

    this.eventService
      .deleteReservation(id)
      .pipe(
        switchMap(() =>
          this.eventService.getEventById(eventId).pipe(
            switchMap((event) =>
              this.eventService.updateEventSeats(
                eventId,
                event.bookedSeats.filter((seat) => !seats.includes(seat))
              )
            ),
            catchError(() => of(null))
          )
        )
      )
      .subscribe({
        next: () => {
          const updated = this.tickets().filter((t) => t.reservation.id !== id);
          this.tickets.set(updated);
          this.bookingService.setReservationCount(updated.length);
        },
        error: () => {}
      });
  }

  // Ouvre automatiquement le nouveau billet avec confettis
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

  // Construit un événement minimal si l'original est introuvable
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
