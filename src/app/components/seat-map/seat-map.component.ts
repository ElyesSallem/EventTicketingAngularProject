import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SeatStatusDirective } from '../../directives/seat-status.directive';

/**
 * PLAN DE SALLE (composant de présentation).
 * Reçoit les places vendues et sélectionnées (@Input) et émet la place cliquée (@Output).
 * L'apparence de chaque place est gérée par la directive personnalisée appSeatStatus.
 */
@Component({
  selector: 'app-seat-map',
  standalone: true,
  imports: [SeatStatusDirective],
  templateUrl: './seat-map.component.html'
})
export class SeatMapComponent {
  @Input() bookedSeats: string[] = [];
  @Input() selectedSeats: string[] = [];
  @Output() seatToggled = new EventEmitter<string>();

  // Salle de 4 rangées × 6 places = 24 places.
  rows = ['A', 'B', 'C', 'D'];
  cols = [1, 2, 3, 4, 5, 6];

  getSeatId(row: string, col: number): string {
    return `${row}${col}`;
  }

  getSeatStatus(seatId: string): 'available' | 'selected' | 'booked' {
    if (this.bookedSeats.includes(seatId)) return 'booked';
    if (this.selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  }

  /** L'enfant ne modifie rien lui-même : il prévient le parent avec un @Output. */
  onToggle(seatId: string): void {
    if (!this.bookedSeats.includes(seatId)) {
      this.seatToggled.emit(seatId);
    }
  }
}
