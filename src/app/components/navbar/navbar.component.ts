import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BookingService } from '../../services/booking.service';

/**
 * BARRE DE NAVIGATION.
 * `routerLinkActive` met en avant l'onglet de la page courante.
 * Le badge lit `reservationCount` dans BookingService (service partagé) :
 * il se met à jour dès que « Mes billets » change le nombre de réservations.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent {
  constructor(public bookingService: BookingService) {}
}
