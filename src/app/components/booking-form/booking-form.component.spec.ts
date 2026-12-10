import { TestBed } from '@angular/core/testing';
import { BookingFormComponent } from './booking-form.component';

describe('BookingFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFormComponent]
    }).compileComponents();
  });

  it('should validate required fields and phone pattern', () => {
    const fixture = TestBed.createComponent(BookingFormComponent);
    const component = fixture.componentInstance;

    expect(component.form.valid).toBe(false);

    component.form.setValue({
      name: 'Elyes Sallem',
      email: 'elyes@example.com',
      phone: '22334455'
    });
    expect(component.form.valid).toBe(true);
  });

  it('refuse un nom sans prénom grâce au validateur personnalisé', () => {
    const component = TestBed.createComponent(BookingFormComponent).componentInstance;
    const name = component.form.get('name')!;

    name.setValue('Elyes');
    expect(name.hasError('fullName')).toBe(true);

    name.markAsTouched();
    expect(component.errorFor('name')).toContain('prénom et votre nom');

    name.setValue('Elyes Sallem');
    expect(name.valid).toBe(true);
  });

  it('reset() vide les champs et efface les erreurs', () => {
    const component = TestBed.createComponent(BookingFormComponent).componentInstance;
    component.form.setValue({ name: 'Elyes', email: 'x', phone: '1' });
    component.form.markAllAsTouched();

    component.reset();

    expect(component.form.value).toEqual({ name: '', email: '', phone: '' });
    expect(component.isInvalid('name')).toBe(false);
  });
});
