import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { IngresoStockRequest, MovimientoStock } from '../models/movimiento-stock';
import { Producto } from '../models/producto';
import { mensajeDeError } from './api-error';

/**
 * Stock de los productos (`/api/stock`, contrato v2).
 *
 * El stock siempre es el que devuelve el backend: tras reponer se pisa el producto con la
 * respuesta, nunca se suma en el front.
 */
@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/stock`;

  private readonly _productos = signal<Producto[]>([]);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _errorIngreso = signal<string | null>(null);
  private readonly _ingresandoId = signal<number | null>(null);

  readonly productos = this._productos.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  /** Error de la ultima carga de la lista. */
  readonly error = this._error.asReadonly();
  /** Error de la ultima reposicion. */
  readonly errorIngreso = this._errorIngreso.asReadonly();
  /** Producto cuya reposicion esta en curso, o null. */
  readonly ingresandoId = this._ingresandoId.asReadonly();

  readonly bebidas = computed(() => this._productos().filter((p) => p.categoria === 'BEBIDA'));
  readonly comidas = computed(() => this._productos().filter((p) => p.categoria === 'COMIDA'));

  /** `GET /api/stock`. */
  cargar(): void {
    this._cargando.set(true);
    this._error.set(null);
    this.http
      .get<Producto[]>(this.url)
      .pipe(finalize(() => this._cargando.set(false)))
      .subscribe({
        next: (productos) => this._productos.set(productos),
        error: (err: unknown) => this._error.set(mensajeDeError(err)),
      });
  }

  /** `POST /api/stock/{productoId}/ingreso`. Emite el producto actualizado si sale bien. */
  reponer(productoId: number, cantidad: number): Observable<Producto> {
    const body: IngresoStockRequest = { cantidad };
    this._errorIngreso.set(null);
    this._ingresandoId.set(productoId);
    return this.http.post<Producto>(`${this.url}/${productoId}/ingreso`, body).pipe(
      tap((actualizado) =>
        this._productos.update((productos) =>
          productos.map((p) => (p.id === actualizado.id ? actualizado : p)),
        ),
      ),
      catchError((err: unknown) => {
        this._errorIngreso.set(mensajeDeError(err));
        return EMPTY;
      }),
      finalize(() => this._ingresandoId.set(null)),
    );
  }

  /** `GET /api/stock/{productoId}/movimientos`. Mas recientes primero, segun el backend. */
  movimientos(productoId: number): Observable<MovimientoStock[]> {
    return this.http.get<MovimientoStock[]>(`${this.url}/${productoId}/movimientos`);
  }

  limpiarErrorIngreso(): void {
    this._errorIngreso.set(null);
  }
}
