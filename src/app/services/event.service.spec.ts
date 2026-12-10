import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EventService } from './event.service';
import { Reservation } from '../models/reservation.model';

/**
 * Tests du service HTTP avec HttpTestingController :
 * aucune vraie requête ne part, on vérifie l'URL, la méthode et le corps envoyés,
 * puis on simule la réponse du serveur avec `flush`.
 */
describe('EventService (HTTP)', () => {
  let service: EventService;
  let http: HttpTestingController;
  const api = 'http://localhost:3000';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(EventService);
    http = TestBed.inject(HttpTestingController);
  });

  // Vérifie qu'aucune requête inattendue n'est restée en attente.
  afterEach(() => http.verify());

  it('GET /events renvoie la liste des événements', () => {
    let count = 0;
    service.getEvents().subscribe((events) => (count = events.length));

    const req = http.expectOne(`${api}/events`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: '1' }, { id: '2' }]);

    expect(count).toBe(2);
  });

  it('PATCH /events/:id n’envoie que les places réservées', () => {
    service.updateEventSeats('3', ['A1', 'B2']).subscribe();

    const req = http.expectOne(`${api}/events/3`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ bookedSeats: ['A1', 'B2'] });
    req.flush({});
  });

  it('POST /reservations envoie la réservation', () => {
    const reservation = { eventId: '1', seats: ['A1'] } as Reservation;
    service.createReservation(reservation).subscribe();

    const req = http.expectOne(`${api}/reservations`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(reservation);
    req.flush({ ...reservation, id: 'ab12' });
  });

  it('DELETE /reservations/:id supprime la réservation', () => {
    service.deleteReservation('ab12').subscribe();

    const req = http.expectOne(`${api}/reservations/ab12`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
