import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

// Statuts possibles d'une place
type SeatStatus = 'available' | 'selected' | 'booked';

// Classes Tailwind associées à chaque statut
const STATUS_CLASSES: Record<SeatStatus, string[]> = {
  available: ['bg-white', 'text-navy-600', 'border-navy-200', 'hover:border-brand-500', 'hover:text-brand-600', 'hover:-translate-y-0.5'],
  selected: ['bg-brand-600', 'text-white', 'border-brand-600', 'shadow-glow', '-translate-y-0.5'],
  booked: ['bg-navy-100', 'text-navy-300', 'border-navy-100', 'cursor-not-allowed']
};

// Liste unique de toutes les classes de statut
const ALL_CLASSES = Array.from(new Set(Object.values(STATUS_CLASSES).flat()));

// Directive qui applique le style et l'état désactivé selon le statut de la place
@Directive({
  selector: '[appSeatStatus]',
  standalone: true
})
export class SeatStatusDirective implements OnChanges {
  // Statut reçu depuis le template
  @Input() appSeatStatus: SeatStatus = 'available';

  // Injecte l'élément DOM et le moteur de rendu
  constructor(private el: ElementRef, private renderer: Renderer2) {}

  // Met à jour les classes CSS et l'attribut disabled à chaque changement
  ngOnChanges(): void {
    const nativeEl = this.el.nativeElement;
    ALL_CLASSES.forEach((cls) => this.renderer.removeClass(nativeEl, cls));
    STATUS_CLASSES[this.appSeatStatus].forEach((cls) => this.renderer.addClass(nativeEl, cls));
    this.renderer.setProperty(nativeEl, 'disabled', this.appSeatStatus === 'booked');
  }
}
