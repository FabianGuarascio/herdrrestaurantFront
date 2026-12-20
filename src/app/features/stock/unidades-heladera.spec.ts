import { LUGARES_POR_ESTANTE, unidadesHeladera } from './unidades-heladera';

describe('unidadesHeladera', () => {
  function llenos(stock: number): number {
    return unidadesHeladera(stock).lugares.filter(Boolean).length;
  }

  it('dibuja una unidad por cada unidad en stock', () => {
    expect(llenos(3)).toBe(3);
    expect(unidadesHeladera(3).excedente).toBe(0);
    expect(unidadesHeladera(3).lugares).toHaveLength(LUGARES_POR_ESTANTE);
  });

  it('con stock 0 deja todos los lugares vacios', () => {
    expect(llenos(0)).toBe(0);
    expect(unidadesHeladera(0).excedente).toBe(0);
  });

  it('llena primero los lugares de la izquierda', () => {
    expect(unidadesHeladera(2, 4).lugares).toEqual([true, true, false, false]);
  });

  it('topea el dibujo y reporta el excedente', () => {
    expect(llenos(24)).toBe(LUGARES_POR_ESTANTE);
    expect(unidadesHeladera(24).excedente).toBe(24 - LUGARES_POR_ESTANTE);
    expect(unidadesHeladera(LUGARES_POR_ESTANTE).excedente).toBe(0);
  });

  it('no dibuja nada con valores negativos', () => {
    expect(llenos(-2)).toBe(0);
    expect(unidadesHeladera(-2).excedente).toBe(0);
  });
});
