/**
 * Geometria del dibujo de una mesa segun su capacidad.
 *
 * Funcion pura: no sabe nada de Angular ni de la API. Devuelve un viewBox y los rectangulos
 * del tablero y de cada silla, en unidades SVG. La forma cambia con la capacidad para que
 * de un vistazo se distinga una mesa de 2 (redonda), de 4 (cuadrada) o de 6+ (rectangular).
 */

export type FormaMesa = 'redonda' | 'cuadrada' | 'rectangular';

export interface Rect {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface GeometriaMesa {
  forma: FormaMesa;
  /** Ancho del viewBox. */
  ancho: number;
  /** Alto del viewBox. */
  alto: number;
  tablero: Rect;
  /** Una silla por lugar, en el orden en que se van sentando los comensales. */
  sillas: Rect[];
}

/** Largo de la silla sobre el borde de la mesa. */
const SILLA_LARGO = 20;
/** Profundidad de la silla. */
const SILLA_PROF = 12;
/** Separacion entre silla y tablero. */
const SEPARACION = 4;
/** Margen alrededor del tablero donde van las sillas. */
const MARGEN = SILLA_PROF + SEPARACION + 4;
/** Espacio de cada silla a lo largo de una mesa rectangular. */
const PASO = 30;

export function geometriaMesa(capacidad: number): GeometriaMesa {
  const lugares = Math.max(1, Math.floor(capacidad));
  if (lugares <= 2) {
    return redonda(lugares);
  }
  if (lugares <= 4) {
    return cuadrada(lugares);
  }
  return rectangular(lugares);
}

function redonda(lugares: number): GeometriaMesa {
  const lado = 44;
  const tablero: Rect = { x: MARGEN, y: MARGEN, ancho: lado, alto: lado };
  const total = lado + MARGEN * 2;
  const sillas = [arriba(tablero, total / 2), abajo(tablero, total / 2)].slice(0, lugares);
  return { forma: 'redonda', ancho: total, alto: total, tablero, sillas };
}

function cuadrada(lugares: number): GeometriaMesa {
  const lado = 52;
  const tablero: Rect = { x: MARGEN, y: MARGEN, ancho: lado, alto: lado };
  const total = lado + MARGEN * 2;
  const centro = total / 2;
  const sillas = [
    arriba(tablero, centro),
    abajo(tablero, centro),
    izquierda(tablero, centro),
    derecha(tablero, centro),
  ].slice(0, lugares);
  return { forma: 'cuadrada', ancho: total, alto: total, tablero, sillas };
}

function rectangular(lugares: number): GeometriaMesa {
  // Una silla en cada cabecera y el resto repartido entre los lados largos.
  const laterales = lugares - 2;
  const porLadoArriba = Math.ceil(laterales / 2);
  const porLadoAbajo = laterales - porLadoArriba;
  const anchoTablero = porLadoArriba * PASO + 10;
  const altoTablero = 44;
  const tablero: Rect = { x: MARGEN, y: MARGEN, ancho: anchoTablero, alto: altoTablero };
  const ancho = anchoTablero + MARGEN * 2;
  const alto = altoTablero + MARGEN * 2;

  const centroDeLugar = (i: number) => tablero.x + 5 + i * PASO + PASO / 2;
  const sillas: Rect[] = [];
  for (let i = 0; i < porLadoArriba; i++) {
    sillas.push(arriba(tablero, centroDeLugar(i)));
  }
  for (let i = 0; i < porLadoAbajo; i++) {
    sillas.push(abajo(tablero, centroDeLugar(i)));
  }
  sillas.push(izquierda(tablero, alto / 2), derecha(tablero, alto / 2));
  return { forma: 'rectangular', ancho, alto, tablero, sillas };
}

function arriba(t: Rect, cx: number): Rect {
  return {
    x: cx - SILLA_LARGO / 2,
    y: t.y - SEPARACION - SILLA_PROF,
    ancho: SILLA_LARGO,
    alto: SILLA_PROF,
  };
}

function abajo(t: Rect, cx: number): Rect {
  return {
    x: cx - SILLA_LARGO / 2,
    y: t.y + t.alto + SEPARACION,
    ancho: SILLA_LARGO,
    alto: SILLA_PROF,
  };
}

function izquierda(t: Rect, cy: number): Rect {
  return {
    x: t.x - SEPARACION - SILLA_PROF,
    y: cy - SILLA_LARGO / 2,
    ancho: SILLA_PROF,
    alto: SILLA_LARGO,
  };
}

function derecha(t: Rect, cy: number): Rect {
  return {
    x: t.x + t.ancho + SEPARACION,
    y: cy - SILLA_LARGO / 2,
    ancho: SILLA_PROF,
    alto: SILLA_LARGO,
  };
}
