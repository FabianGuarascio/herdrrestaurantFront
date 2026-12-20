import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Producto } from '../models/producto';
import { mensajeDeError } from './api-error';

/** Menu disponible para cargar comandas. */
@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/productos`;

  private readonly _productos = signal<Producto[]>([]);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly productos = this._productos.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  readonly error = this._error.asReadonly();

  readonly bebidas = computed(() => this._productos().filter((p) => p.categoria === 'BEBIDA'));
  readonly comidas = computed(() => this._productos().filter((p) => p.categoria === 'COMIDA'));

  /** `GET /api/productos`. Se pide una sola vez salvo que haya fallado. */
  cargarProductos(): void {
    if (this._cargando() || this._productos().length > 0) {
      return;
    }
    this.recargarProductos();
  }

  recargarProductos(): void {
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
}
