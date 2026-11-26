import { Component, OnInit } from '@angular/core';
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
  events: EventItem[] = [];
  searchTerm = '';
  selectedCategory = 'Tous';
  categories = ['Tous', 'Concert', 'Conférence', 'Sport', 'Théâtre'];
  loading = true;
  error = '';

  constructor(private eventService: EventService, private router: Router) {}

  ngOnInit(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les événements. Vérifiez que json-server est lancé.';
        this.loading = false;
      }
    });
  }

  get filteredEvents(): EventItem[] {
    return this.events.filter((ev) => {
      const matchesCategory = this.selectedCategory === 'Tous' || ev.category === this.selectedCategory;
      const matchesSearch = ev.title.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }

  goToEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }
}
