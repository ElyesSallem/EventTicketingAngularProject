import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { fullNameValidator } from '../../validators/name.validator';

// Formulaire réactif de réservation
@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyTndPipe],
  templateUrl: './booking-form.component.html'
})
export class BookingFormComponent {
  // Places sélectionnées
  @Input() selectedSeats: string[] = [];
  // Prix unitaire d'une place
  @Input() pricePerSeat = 0;
  // Indique si l'envoi est en cours
  @Input() submitting = false;
  // Événement émis à la soumission valide
  @Output() bookingSubmitted = new EventEmitter<{ name: string; email: string; phone: string }>();

  // Groupe de contrôles du formulaire
  form: FormGroup;

  // Initialise le formulaire et ses validateurs
  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), fullNameValidator]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]]
    });
  }

  // Indique si un champ est invalide et déjà touché
  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && control.touched;
  }

  // Retourne le message d'erreur adapté au champ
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

  // Calcule le prix total de la réservation
  get totalPrice(): number {
    return this.selectedSeats.length * this.pricePerSeat;
  }

  // Vide les champs et efface les erreurs (appelée par le parent via @ViewChild)
  reset(): void {
    this.form.reset({ name: '', email: '', phone: '' });
  }

  // Valide le formulaire puis émet les données au parent
  onSubmit(): void {
    if (this.form.invalid || this.selectedSeats.length === 0) {
      this.form.markAllAsTouched();
      return;
    }
    this.bookingSubmitted.emit(this.form.value);
  }
}
