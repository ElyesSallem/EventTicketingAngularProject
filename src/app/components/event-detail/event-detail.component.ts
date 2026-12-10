import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { DaysUntilPipe } from '../../pipes/days-until.pipe';
import { FavoritesService } from '../../services/favorites.service';
import { CountdownComponent } from '../countdown/countdown.component';
import { downloadIcs, shareEvent } from '../../utils/calendar';
import { SeatMapComponent } from '../seat-map/seat-map.component';
import { BookingFormComponent } from '../booking-form/booking-form.component';

/**
 * PAGE DÉTAIL D'UN ÉVÉNEMENT (/events/:id), chargée en lazy loading.
 * Composant « parent » de la réservation : il reçoit les événements du plan de
 * salle (seatToggled) et du formulaire (bookingSubmitted) et fait les requêtes HTTP.
 */
@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, DaysUntilPipe, CountdownComponent, SeatMapComponent, BookingFormComponent],
  templateUrl: './event-detail.component.html'
})
export class EventDetailComponent implements OnInit, OnDestroy {
  event = signal<EventItem | null>(null);
  loading = signal(true);
  submitting = signal(false);
  shareLabel = signal('Partager');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    public bookingService: BookingService,
    public favorites: FavoritesService
  ) {}

  addToCalendar(ev: EventItem): void {
    downloadIcs(ev);
  }

  /** Partage natif, ou copie du lien : le bouton affiche alors « Lien copié ! » 2 secondes. */
  async share(ev: EventItem): Promise<void> {
    const result = await shareEvent(ev);
    if (result === 'copied') {
      this.shareLabel.set('Lien copié !');
      setTimeout(() => this.shareLabel.set('Partager'), 2000);
    }
  }

  ngOnInit(): void {
    // Les données ont déjà été chargées par le resolver (voir app.routes.ts).
    // On s'abonne à `data` pour suivre aussi un passage direct d'un événement à un autre.
    this.route.data.subscribe((data) => {
      this.event.set(data['event'] ?? null);
      this.loading.set(false);
    });
  }

  /** En quittant la page, on vide la sélection pour ne pas la retrouver sur un autre événement. */
  ngOnDestroy(): void {
    this.bookingService.clearSeats();
  }

  onSeatToggled(seat: string): void {
    this.bookingService.toggleSeat(seat);
  }

  /**
   * Réservation, avec deux requêtes enchaînées par switchMap :
   * 1. POST /reservations crée la réservation ;
   * 2. PATCH /events/:id ajoute les places aux places vendues.
   * Puis on va sur « Mes billets » avec ?nouveau=<id> pour fêter la réservation.
   */
  onBookingSubmitted(customer: { name: string; email: string; phone: string }): void {
    const currentEvent = this.event();
    if (!currentEvent) return;
    this.submitting.set(true);
    const seats = this.bookingService.selectedSeats();
    const updatedBookedSeats = [...currentEvent.bookedSeats, ...seats];

    const reservation: Reservation = {
      eventId: currentEvent.id,
      eventTitle: currentEvent.title,
      eventDate: currentEvent.date,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      seats,
      totalPrice: seats.length * currentEvent.price,
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.eventService
      .createReservation(reservation)
      .pipe(
        switchMap((created) =>
          this.eventService.updateEventSeats(currentEvent.id, updatedBookedSeats).pipe(map(() => created))
        )
      )
      .subscribe({
        next: (created) => {
          this.bookingService.clearSeats();
          this.submitting.set(false);
          this.router.navigate(['/my-tickets'], { queryParams: { nouveau: created.id } });
        },
        error: () => {
          this.submitting.set(false);
        }
      });
  }
}
