/** Categorias de producto segun API-CONTRACT.md. */
export type CategoriaProducto = 'BEBIDA' | 'COMIDA';

/** Producto del menu, tal como lo devuelven `GET /api/productos` y `GET /api/stock`. */
export interface Producto {
  id: number;
  nombre: string;
  categoria: CategoriaProducto;
  /** Pesos, numero decimal. Nunca string. */
  precio: number;
  /** Unidades disponibles (v2). Entero >= 0. Lo descuenta el backend, nunca el front. */
  stock: number;
}
