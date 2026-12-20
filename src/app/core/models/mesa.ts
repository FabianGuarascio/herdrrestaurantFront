/** Estados posibles de una mesa segun API-CONTRACT.md. */
export type EstadoMesa = 'LIBRE' | 'OCUPADA';

/** Mesa del salon, tal como la devuelve `GET /api/mesas`. */
export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  estado: EstadoMesa;
  /** 0 cuando la mesa esta libre. */
  comensales: number;
  /** Id de la comanda abierta, o null si no tiene ninguna. */
  comandaAbiertaId: number | null;
}

/** Body de `POST /api/mesas/{id}/ocupar`. */
export interface OcuparMesaRequest {
  comensales: number;
}
