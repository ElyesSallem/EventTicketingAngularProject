/**
 * MODÈLE : une réservation (collection « reservations » de db.json).
 * `id` est optionnel : c'est json-server qui le génère lors du POST.
 */
export interface Reservation {
  id?: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  seats: string[];
  totalPrice: number;
  createdAt: string;
}
