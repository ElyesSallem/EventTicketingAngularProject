import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EventItem } from '../models/event.model';
import { Reservation } from '../models/reservation.model';

/**
 * SERVICE HTTP : toutes les requêtes vers l'API json-server.
 * Chaque méthode renvoie un Observable ; la requête ne part qu'au `subscribe`.
 * Verbes utilisés : GET, POST, PATCH et DELETE.
 */
@Injectable({
  providedIn: 'root'
})
export class EventService {
  // Adresse de json-server (lancé avec : npx json-server db.json --port 3000).
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${this.apiUrl}/events`);
  }

  getEventById(id: string): Observable<EventItem> {
    return this.http.get<EventItem>(`${this.apiUrl}/events/${id}`);
  }

  /** PATCH : ne modifie que `bookedSeats`, pas le reste de l'événement. */
  updateEventSeats(id: string, bookedSeats: string[]): Observable<EventItem> {
    return this.http.patch<EventItem>(`${this.apiUrl}/events/${id}`, { bookedSeats });
  }

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/reservations`);
  }

  /** POST : json-server génère l'`id` de la nouvelle réservation. */
  createReservation(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.apiUrl}/reservations`, reservation);
  }

  deleteReservation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/reservations/${id}`);
  }
}
