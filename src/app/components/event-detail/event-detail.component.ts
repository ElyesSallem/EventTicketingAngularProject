import { Component, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';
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

// Page détail d'un événement et réservation de places
@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, DaysUntilPipe, CountdownComponent, SeatMapComponent, BookingFormComponent],
  templateUrl: './event-detail.component.html'
})
export class EventDetailComponent implements OnInit, OnDestroy {
  // Événement affiché
  event = signal<EventItem | null>(null);
  // État de chargement
  loading = signal(true);
  // État d'envoi de la réservation
  submitting = signal(false);
  // Libellé du bouton de partage
  shareLabel = signal('Partager');

  // @ViewChild : référence directe vers le formulaire enfant, pour appeler sa méthode reset()
  @ViewChild(BookingFormComponent) bookingForm?: BookingFormComponent;

  // Injecte la route, le routeur et les services
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    public bookingService: BookingService,
    public favorites: FavoritesService
  ) {}

  // Bouton « Tout effacer » : vide les places (service) et le formulaire (via @ViewChild)
  clearBooking(): void {
    this.bookingService.clearSeats();
    this.bookingForm?.reset();
  }

  // Télécharge l'événement au format calendrier .ics
  addToCalendar(ev: EventItem): void {
    downloadIcs(ev);
  }

  // Partage l'événement ou copie son lien
  async share(ev: EventItem): Promise<void> {
    const result = await shareEvent(ev);
    if (result === 'copied') {
      this.shareLabel.set('Lien copié !');
      setTimeout(() => this.shareLabel.set('Partager'), 2000);
    }
  }

  // Récupère l'événement chargé par le resolver
  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.event.set(data['event'] ?? null);
      this.loading.set(false);
    });
  }

  // Vide les places sélectionnées à la sortie de la page
  ngOnDestroy(): void {
    this.bookingService.clearSeats();
  }

  // Bascule la sélection d'une place
  onSeatToggled(seat: string): void {
    this.bookingService.toggleSeat(seat);
  }

  // Crée la réservation, met à jour les places puis redirige vers Mes billets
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
