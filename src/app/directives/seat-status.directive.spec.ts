import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SeatStatusDirective } from './seat-status.directive';

// Composant de test minimal qui utilise la directive sur un bouton.
@Component({
  standalone: true,
  imports: [SeatStatusDirective],
  template: `<button [appSeatStatus]="status()">A1</button>`
})
class HostComponent {
  status = signal<'available' | 'selected' | 'booked'>('available');
}

describe('SeatStatusDirective', () => {
  it('change les classes et désactive une place réservée', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.classList.contains('bg-white')).toBe(true);
    expect(button.disabled).toBe(false);

    fixture.componentInstance.status.set('selected');
    fixture.detectChanges();
    expect(button.classList.contains('bg-brand-600')).toBe(true);
    expect(button.classList.contains('bg-white')).toBe(false);

    fixture.componentInstance.status.set('booked');
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });
});
