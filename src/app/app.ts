import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';

/**
 * COMPOSANT RACINE : la coquille de l'application.
 * Il affiche la barre de navigation, puis <router-outlet> (où le routeur place
 * la page active), puis le pied de page.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NavbarComponent],
  templateUrl: './app.html'
})
export class App {
  readonly year = new Date().getFullYear();
}
