import { Injectable, signal } from '@angular/core';

/**
 * SERVICE PARTAGÉ (singleton grâce à providedIn: 'root').
 * - selectedSeats : les places choisies, lues par le plan de salle ET le formulaire ;
 * - reservationCount : le nombre de billets, affiché dans la barre de navigation.
 * Ce sont des signals : l'écran se met à jour automatiquement quand ils changent.
 */
@Injectable({
  providedIn: 'root'
})
export class BookingService {
  selectedSeats = signal<string[]>([]);
  reservationCount = signal<number>(0);

  /** Ajoute ou retire une place ; au maximum 5 places par réservation. */
  toggleSeat(seat: string): void {
    const current = this.selectedSeats();
    if (current.includes(seat)) {
      this.selectedSeats.set(current.filter((s) => s !== seat));
    } else if (current.length < 5) {
      this.selectedSeats.set([...current, seat]);
    }
  }

  clearSeats(): void {
    this.selectedSeats.set([]);
  }

  setReservationCount(count: number): void {
    this.reservationCount.set(count);
  }
}
