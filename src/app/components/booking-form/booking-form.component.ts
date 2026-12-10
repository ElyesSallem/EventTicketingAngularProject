import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { fullNameValidator } from '../../validators/name.validator';

/**
 * FORMULAIRE DE RÉSERVATION (formulaire réactif).
 * Validateurs intégrés : required, minLength, email, pattern.
 * Validateur personnalisé : fullNameValidator (prénom + nom).
 * Il n'envoie rien au serveur : il émet les coordonnées au parent (bookingSubmitted).
 */
@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyTndPipe],
  templateUrl: './booking-form.component.html'
})
export class BookingFormComponent {
  @Input() selectedSeats: string[] = [];
  @Input() pricePerSeat = 0;
  @Input() submitting = false;
  @Output() bookingSubmitted = new EventEmitter<{ name: string; email: string; phone: string }>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    // Formulaire réactif : chaque champ a sa valeur initiale et ses validateurs.
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), fullNameValidator]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]]
    });
  }

  /** Un champ est affiché en erreur seulement s'il est invalide ET déjà touché. */
  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && control.touched;
  }

  /** Message d'erreur du champ, choisi selon le validateur qui a échoué. */
  errorFor(name: string): string {
    const errors = this.form.get(name)?.errors;
    if (!errors) return '';
    if (errors['required']) return 'Ce champ est obligatoire.';
    if (name === 'name') {
      if (errors['minlength']) return 'Le nom doit contenir au moins 3 caractères.';
      if (errors['fullName']) return 'Indiquez votre prénom et votre nom (lettres uniquement).';
    }
    if (name === 'email') return 'Veuillez saisir une adresse email valide.';
    if (name === 'phone') return 'Le numéro doit contenir exactement 8 chiffres.';
    return 'Valeur invalide.';
  }

  get totalPrice(): number {
    return this.selectedSeats.length * this.pricePerSeat;
  }

  /** Envoi : si c'est invalide, on affiche toutes les erreurs ; sinon on émet les données au parent. */
  onSubmit(): void {
    if (this.form.invalid || this.selectedSeats.length === 0) {
      this.form.markAllAsTouched();
      return;
    }
    this.bookingSubmitted.emit(this.form.value);
  }
}
