import { nivelStock, textoNivelStock } from './nivel-stock';

describe('nivelStock', () => {
  it('0 es sin stock', () => {
    expect(nivelStock(0)).toBe('SIN_STOCK');
    expect(textoNivelStock(0)).toBe('Sin stock');
  });

  it('1 a 3 es stock bajo', () => {
    expect(nivelStock(1)).toBe('BAJO');
    expect(nivelStock(3)).toBe('BAJO');
    expect(textoNivelStock(3)).toBe('Stock bajo');
  });

  it('4 o más es disponible', () => {
    expect(nivelStock(4)).toBe('DISPONIBLE');
    expect(textoNivelStock(24)).toBe('Disponible');
  });
});
