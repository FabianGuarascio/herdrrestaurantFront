import { MonedaPipe } from './moneda-pipe';

describe('MonedaPipe', () => {
  const pipe = new MonedaPipe();

  it('formatea un monto con dos decimales', () => {
    expect(pipe.transform(3000)).toContain('3.000,00');
  });

  it('formatea un monto con decimales propios', () => {
    expect(pipe.transform(1500.5)).toContain('1.500,50');
  });

  it('devuelve un guion cuando no hay valor', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
