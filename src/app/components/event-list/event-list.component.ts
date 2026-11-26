import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EventItem } from '../../models/event.model';
import { EventService } from '../../services/event.service';
import { EventCardComponent } from '../event-card/event-card.component';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [FormsModule, EventCardComponent],
  templateUrl: './event-list.component.html'
})
export class EventListComponent implements OnInit {
  events = signal<EventItem[]>([]);
  searchTerm = '';
  selectedCategory = 'Tous';
  categories = ['Tous', 'Concert', 'Conférence', 'Sport', 'Théâtre'];
  loading = signal(true);
  error = signal('');

  constructor(private eventService: EventService, private router: Router) {}

  ngOnInit(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les événements. Vérifiez que json-server est lancé.');
        this.loading.set(false);
      }
    });
  }

  get filteredEvents(): EventItem[] {
    return this.events().filter((ev) => {
      const matchesCategory = this.selectedCategory === 'Tous' || ev.category === this.selectedCategory;
      const matchesSearch = ev.title.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }

  goToEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }
}
