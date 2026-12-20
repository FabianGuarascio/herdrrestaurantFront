import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Mesa, OcuparMesaRequest } from '../models/mesa';
import { mensajeDeError } from './api-error';

/**
 * Estado canonico de las mesas del salon.
 *
 * Es la unica fuente de verdad sobre `estado`, `comensales` y `comandaAbiertaId`:
 * cualquier operacion que los cambie termina reflejada aca.
 */
@Injectable({ providedIn: 'root' })
export class MesasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/mesas`;

  private readonly _mesas = signal<Mesa[]>([]);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _errorAccion = signal<string | null>(null);
  private readonly _accionEnCurso = signal(false);

  readonly mesas = this._mesas.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  /** Error de la ultima carga de la grilla. */
  readonly error = this._error.asReadonly();
  /** Error de la ultima accion (ocupar / liberar). Sobrevive a una recarga de la grilla. */
  readonly errorAccion = this._errorAccion.asReadonly();
  readonly accionEnCurso = this._accionEnCurso.asReadonly();
  readonly hayMesas = computed(() => this._mesas().length > 0);

  mesaPorId(id: number): Mesa | undefined {
    return this._mesas().find((mesa) => mesa.id === id);
  }

  /**
   * `GET /api/mesas`. Un error no borra las mesas ya cargadas.
   *
   * Si ya hay una carga en curso no se dispara otra: la grilla y el panel de la comanda
   * piden las mesas al inicializarse y de otro modo saldrian dos peticiones iguales.
   */
  cargarMesas(): void {
    if (this._cargando()) {
      return;
    }
    this._cargando.set(true);
    this.http
      .get<Mesa[]>(this.url)
      .pipe(finalize(() => this._cargando.set(false)))
      .subscribe({
        next: (mesas) => {
          this._mesas.set(mesas);
          this._error.set(null);
        },
        error: (err: unknown) => this._error.set(mensajeDeError(err)),
      });
  }

  /** `POST /api/mesas/{id}/ocupar`. Emite solo si el backend confirmo. */
  ocupar(id: number, comensales: number): Observable<Mesa> {
    const body: OcuparMesaRequest = { comensales };
    return this.mutar(this.http.post<Mesa>(`${this.url}/${id}/ocupar`, body));
  }

  /** `POST /api/mesas/{id}/liberar`. Emite solo si el backend confirmo. */
  liberar(id: number): Observable<Mesa> {
    return this.mutar(this.http.post<Mesa>(`${this.url}/${id}/liberar`, null));
  }

  limpiarError(): void {
    this._error.set(null);
    this._errorAccion.set(null);
  }

  private mutar(peticion: Observable<Mesa>): Observable<Mesa> {
    this._errorAccion.set(null);
    this._accionEnCurso.set(true);
    return peticion.pipe(
      tap((mesa) => this.reemplazar(mesa)),
      catchError((err: unknown) => {
        this._errorAccion.set(mensajeDeError(err));
        return EMPTY;
      }),
      finalize(() => this._accionEnCurso.set(false)),
    );
  }

  private reemplazar(actualizada: Mesa): void {
    this._mesas.update((mesas) =>
      mesas.some((mesa) => mesa.id === actualizada.id)
        ? mesas.map((mesa) => (mesa.id === actualizada.id ? actualizada : mesa))
        : [...mesas, actualizada],
    );
  }
}
