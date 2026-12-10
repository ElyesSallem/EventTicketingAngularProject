/**
 * MODÈLE : un événement, tel qu'il est stocké dans db.json (collection « events »).
 * `bookedSeats` contient les places déjà vendues, par exemple ["A1", "B4"].
 */
export interface EventItem {
  id: string;
  title: string;
  category: 'Concert' | 'Conférence' | 'Sport' | 'Théâtre';
  date: string;
  time: string;
  venue: string;
  price: number;
  totalSeats: number;
  bookedSeats: string[];
  image: string;
  description: string;
}
