import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SeatStatusDirective } from '../../directives/seat-status.directive';

// Plan de salle interactif pour choisir les places
@Component({
  selector: 'app-seat-map',
  standalone: true,
  imports: [SeatStatusDirective],
  templateUrl: './seat-map.component.html'
})
export class SeatMapComponent {
  // Places déjà réservées
  @Input() bookedSeats: string[] = [];
  // Places actuellement sélectionnées
  @Input() selectedSeats: string[] = [];
  // Événement émis lors du clic sur une place
  @Output() seatToggled = new EventEmitter<string>();

  // Rangées de la salle
  rows = ['A', 'B', 'C', 'D'];
  // Colonnes de la salle
  cols = [1, 2, 3, 4, 5, 6];

  // Construit l'identifiant d'une place
  getSeatId(row: string, col: number): string {
    return `${row}${col}`;
  }

  // Retourne le statut d'une place
  getSeatStatus(seatId: string): 'available' | 'selected' | 'booked' {
    if (this.bookedSeats.includes(seatId)) return 'booked';
    if (this.selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  }

  // Émet la place cliquée si elle est disponible
  onToggle(seatId: string): void {
    if (!this.bookedSeats.includes(seatId)) {
      this.seatToggled.emit(seatId);
    }
  }
}
