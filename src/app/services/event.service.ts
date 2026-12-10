import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EventItem } from '../models/event.model';
import { Reservation } from '../models/reservation.model';

// Service d'accès à l'API REST des événements et réservations
@Injectable({
  providedIn: 'root'
})
export class EventService {
  // URL de base du serveur JSON
  private apiUrl = 'http://localhost:3000';

  // Injecte le client HTTP
  constructor(private http: HttpClient) {}

  // Récupère tous les événements
  getEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${this.apiUrl}/events`);
  }

  // Récupère un événement par son identifiant
  getEventById(id: string): Observable<EventItem> {
    return this.http.get<EventItem>(`${this.apiUrl}/events/${id}`);
  }

  // Met à jour les places réservées d'un événement
  updateEventSeats(id: string, bookedSeats: string[]): Observable<EventItem> {
    return this.http.patch<EventItem>(`${this.apiUrl}/events/${id}`, { bookedSeats });
  }

  // Récupère toutes les réservations
  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/reservations`);
  }

  // Crée une nouvelle réservation
  createReservation(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.apiUrl}/reservations`, reservation);
  }

  // Supprime une réservation par son identifiant
  deleteReservation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/reservations/${id}`);
  }
}
