/** Estados posibles de una comanda segun API-CONTRACT.md. */
export type EstadoComanda = 'ABIERTA' | 'CERRADA';

/** Linea de una comanda. El `subtotal` lo calcula el backend. */
export interface ComandaItem {
  id: number;
  productoId: number;
  nombreProducto: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

/** Comanda de una mesa. El `total` lo calcula el backend; el front nunca lo manda. */
export interface Comanda {
  id: number;
  mesaId: number;
  estado: EstadoComanda;
  items: ComandaItem[];
  total: number;
  /** ISO-8601 UTC. */
  creadaEn: string;
}

/** Item dentro del body de `POST /api/comandas`. */
export interface NuevoComandaItem {
  productoId: number;
  cantidad: number;
}

/** Body de `POST /api/comandas`. */
export interface CrearComandaRequest {
  mesaId: number;
  items: NuevoComandaItem[];
}

/** Body de `POST /api/comandas/{id}/items`. */
export type AgregarItemRequest = NuevoComandaItem;
