/** Categorias de producto segun API-CONTRACT.md. */
export type CategoriaProducto = 'BEBIDA' | 'COMIDA';

/** Producto del menu, tal como lo devuelve `GET /api/productos`. */
export interface Producto {
  id: number;
  nombre: string;
  categoria: CategoriaProducto;
  /** Pesos, numero decimal. Nunca string. */
  precio: number;
}
