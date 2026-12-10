import { Injectable, signal } from '@angular/core';

// Service d'état partagé pour la sélection de places et le compteur de billets
@Injectable({
  providedIn: 'root'
})
export class BookingService {
  // Places actuellement sélectionnées
  selectedSeats = signal<string[]>([]);
  // Nombre total de réservations affiché dans la barre de navigation
  reservationCount = signal<number>(0);

  // Ajoute ou retire une place (maximum 5)
  toggleSeat(seat: string): void {
    const current = this.selectedSeats();
    if (current.includes(seat)) {
      this.selectedSeats.set(current.filter((s) => s !== seat));
    } else if (current.length < 5) {
      this.selectedSeats.set([...current, seat]);
    }
  }

  // Réinitialise les places sélectionnées
  clearSeats(): void {
    this.selectedSeats.set([]);
  }

  // Met à jour le nombre de réservations
  setReservationCount(count: number): void {
    this.reservationCount.set(count);
  }
}
