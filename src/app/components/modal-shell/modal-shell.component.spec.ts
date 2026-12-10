import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ModalShellComponent } from './modal-shell.component';

// Parent de test qui projette un titre et un contenu dans la fenêtre
@Component({
  standalone: true,
  imports: [ModalShellComponent],
  template: `
    <app-modal-shell label="Test" (closed)="closedCount = closedCount + 1">
      <p modal-title class="titre">Titre</p>
      <p class="contenu">Contenu</p>
    </app-modal-shell>
  `
})
class HostComponent {
  closedCount = 0;
}

describe('ModalShellComponent', () => {
  it('projette le titre et le contenu fournis par le parent', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const dialog: HTMLElement = fixture.nativeElement.querySelector('[role="dialog"]');
    expect(dialog.querySelector('.titre')?.textContent).toBe('Titre');
    expect(dialog.querySelector('.contenu')?.textContent).toBe('Contenu');
  });

  it('demande la fermeture avec la touche Échap et le bouton', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.nativeElement.querySelector('button[aria-label="Fermer"]').click();
    expect(fixture.componentInstance.closedCount).toBe(2);
  });
});
