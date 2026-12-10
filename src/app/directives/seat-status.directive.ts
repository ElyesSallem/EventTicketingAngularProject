import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

type SeatStatus = 'available' | 'selected' | 'booked';

// Les classes Tailwind de chaque statut.
const STATUS_CLASSES: Record<SeatStatus, string[]> = {
  available: ['bg-white', 'text-navy-600', 'border-navy-200', 'hover:border-brand-500', 'hover:text-brand-600', 'hover:-translate-y-0.5'],
  selected: ['bg-brand-600', 'text-white', 'border-brand-600', 'shadow-glow', '-translate-y-0.5'],
  booked: ['bg-navy-100', 'text-navy-300', 'border-navy-100', 'cursor-not-allowed']
};

const ALL_CLASSES = Array.from(new Set(Object.values(STATUS_CLASSES).flat()));

/**
 * DIRECTIVE D'ATTRIBUT PERSONNALISÉE : [appSeatStatus]="statut".
 * Donne à une place l'apparence de son statut (disponible, sélectionnée, réservée)
 * et désactive les places réservées. ElementRef donne l'élément HTML,
 * Renderer2 le modifie sans toucher directement au DOM.
 */
@Directive({
  selector: '[appSeatStatus]',
  standalone: true
})
export class SeatStatusDirective implements OnChanges {
  @Input() appSeatStatus: SeatStatus = 'available';

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  /** À chaque changement de statut : on retire toutes les classes, puis on met celles du nouveau statut. */
  ngOnChanges(): void {
    const nativeEl = this.el.nativeElement;
    ALL_CLASSES.forEach((cls) => this.renderer.removeClass(nativeEl, cls));
    STATUS_CLASSES[this.appSeatStatus].forEach((cls) => this.renderer.addClass(nativeEl, cls));
    this.renderer.setProperty(nativeEl, 'disabled', this.appSeatStatus === 'booked');
  }
}
