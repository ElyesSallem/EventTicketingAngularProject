import { DaysUntilPipe } from './days-until.pipe';

// Le pipe compare une date à aujourd'hui : on fabrique des dates relatives.
describe('DaysUntilPipe', () => {
  const pipe = new DaysUntilPipe();
  const inDays = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  it('affiche un texte selon l’écart avec aujourd’hui', () => {
    expect(pipe.transform(inDays(0))).toBe("Aujourd'hui");
    expect(pipe.transform(inDays(1))).toBe('Demain');
    expect(pipe.transform(inDays(5))).toBe('Dans 5 jours');
    expect(pipe.transform(inDays(-2))).toBe('Passé');
  });
});
