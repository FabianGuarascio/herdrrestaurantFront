import { Rect, geometriaMesa } from './geometria-mesa';

function dentroDelViewBox(r: Rect, ancho: number, alto: number): boolean {
  return r.x >= 0 && r.y >= 0 && r.x + r.ancho <= ancho && r.y + r.alto <= alto;
}

function seSuperponen(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.ancho && b.x < a.x + a.ancho && a.y < b.y + b.alto && b.y < a.y + a.alto;
}

describe('geometriaMesa', () => {
  it('dibuja las mesas de 2 redondas, las de 4 cuadradas y las de 6 rectangulares', () => {
    expect(geometriaMesa(2).forma).toBe('redonda');
    expect(geometriaMesa(4).forma).toBe('cuadrada');
    expect(geometriaMesa(6).forma).toBe('rectangular');
  });

  it('pone una silla por lugar de capacidad', () => {
    for (const capacidad of [1, 2, 3, 4, 5, 6, 8, 10]) {
      expect(geometriaMesa(capacidad).sillas.length).toBe(capacidad);
    }
  });

  it('la mesa de 6 es más ancha que alta', () => {
    const g = geometriaMesa(6);
    expect(g.tablero.ancho).toBeGreaterThan(g.tablero.alto);
  });

  it('mantiene tablero y sillas dentro del viewBox y sin superponerse', () => {
    for (const capacidad of [1, 2, 3, 4, 5, 6, 8, 10]) {
      const g = geometriaMesa(capacidad);
      const piezas = [g.tablero, ...g.sillas];
      for (const pieza of piezas) {
        expect(dentroDelViewBox(pieza, g.ancho, g.alto)).toBe(true);
      }
      for (let i = 0; i < piezas.length; i++) {
        for (let j = i + 1; j < piezas.length; j++) {
          expect(seSuperponen(piezas[i], piezas[j])).toBe(false);
        }
      }
    }
  });

  it('tolera capacidades inválidas sin romper el dibujo', () => {
    expect(geometriaMesa(0).sillas.length).toBe(1);
    expect(geometriaMesa(-3).sillas.length).toBe(1);
  });
});
