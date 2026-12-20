/**
 * Cuantos lugares tiene dibujados cada estante de la heladera.
 *
 * El contrato no define una capacidad maxima por producto, asi que no se dibuja un
 * "porcentaje de llenado" (implicaria inventar un 100%). Se dibuja una unidad por cada
 * unidad en stock, hasta este tope; lo que sobra se indica como "+N".
 */
export const LUGARES_POR_ESTANTE = 12;

export interface UnidadesHeladera {
  /** Un elemento por lugar del estante: `true` si hay una unidad dibujada ahi. */
  lugares: boolean[];
  /** Unidades en stock que no entran en el dibujo (0 si entran todas). */
  excedente: number;
}

export function unidadesHeladera(
  stock: number,
  lugares: number = LUGARES_POR_ESTANTE,
): UnidadesHeladera {
  const enStock = Math.max(0, Math.floor(stock));
  const dibujadas = Math.min(enStock, lugares);
  return {
    lugares: Array.from({ length: lugares }, (_, i) => i < dibujadas),
    excedente: enStock - dibujadas,
  };
}
