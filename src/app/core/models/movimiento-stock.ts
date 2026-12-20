/** `INGRESO`: reposicion manual. `CONSUMO`: descontado por una comanda. */
export type TipoMovimientoStock = 'INGRESO' | 'CONSUMO';

/** Movimiento de stock, tal como lo devuelve `GET /api/stock/{productoId}/movimientos`. */
export interface MovimientoStock {
  id: number;
  productoId: number;
  nombreProducto: string;
  tipo: TipoMovimientoStock;
  /** Siempre positivo: el signo lo da `tipo`. */
  cantidad: number;
  /** Stock que quedo despues del movimiento. */
  stockResultante: number;
  /** ISO-8601 UTC. */
  fecha: string;
}

/** Body de `POST /api/stock/{productoId}/ingreso`. Entero >= 1. */
export interface IngresoStockRequest {
  cantidad: number;
}
