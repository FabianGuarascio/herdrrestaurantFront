/** Umbral del contrato v2: `stock <= 3` es stock bajo. */
export const UMBRAL_STOCK_BAJO = 3;

export type NivelStock = 'SIN_STOCK' | 'BAJO' | 'DISPONIBLE';

export function nivelStock(stock: number): NivelStock {
  if (stock <= 0) {
    return 'SIN_STOCK';
  }
  return stock <= UMBRAL_STOCK_BAJO ? 'BAJO' : 'DISPONIBLE';
}

const TEXTOS: Record<NivelStock, string> = {
  SIN_STOCK: 'Sin stock',
  BAJO: 'Stock bajo',
  DISPONIBLE: 'Disponible',
};

/** Texto visible del nivel: el color es solo un refuerzo. */
export function textoNivelStock(stock: number): string {
  return TEXTOS[nivelStock(stock)];
}
