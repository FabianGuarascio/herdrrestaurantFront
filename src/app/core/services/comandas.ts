import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AgregarItemRequest,
  Comanda,
  CrearComandaRequest,
  NuevoComandaItem,
} from '../models/comanda';
import { mensajeDeError } from './api-error';

/**
 * Comanda que se esta viendo o cargando.
 *
 * Toda mutacion devuelve la comanda completa con su `total` ya calculado por el backend,
 * asi que la señal se pisa con la respuesta y nunca se recalcula nada en el front.
 */
@Injectable({ providedIn: 'root' })
export class ComandasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/comandas`;

  private readonly _comanda = signal<Comanda | null>(null);
  private readonly _cargando = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _errorAccion = signal<string | null>(null);
  private readonly _accionEnCurso = signal(false);

  readonly comanda = this._comanda.asReadonly();
  readonly cargando = this._cargando.asReadonly();
  /** Error de la ultima lectura de la comanda. */
  readonly error = this._error.asReadonly();
  /** Error de la ultima accion (crear / agregar item / cerrar). */
  readonly errorAccion = this._errorAccion.asReadonly();
  readonly accionEnCurso = this._accionEnCurso.asReadonly();

  /** `GET /api/comandas/{id}`. */
  obtener(id: number): Observable<Comanda> {
    this._cargando.set(true);
    this._error.set(null);
    return this.http.get<Comanda>(`${this.url}/${id}`).pipe(
      tap((comanda) => {
        this._comanda.set(comanda);
        this._error.set(null);
      }),
      catchError((err: unknown) => {
        this._error.set(mensajeDeError(err));
        return EMPTY;
      }),
      finalize(() => this._cargando.set(false)),
    );
  }

  /** `POST /api/comandas`. Crea la comanda de una mesa con su primer item. */
  crear(mesaId: number, items: NuevoComandaItem[]): Observable<Comanda> {
    const body: CrearComandaRequest = { mesaId, items };
    return this.mutar(this.http.post<Comanda>(this.url, body));
  }

  /** `POST /api/comandas/{id}/items`. */
  agregarItem(comandaId: number, productoId: number, cantidad: number): Observable<Comanda> {
    const body: AgregarItemRequest = { productoId, cantidad };
    return this.mutar(this.http.post<Comanda>(`${this.url}/${comandaId}/items`, body));
  }

  /** `POST /api/comandas/{id}/cerrar`. */
  cerrar(comandaId: number): Observable<Comanda> {
    return this.mutar(this.http.post<Comanda>(`${this.url}/${comandaId}/cerrar`, null));
  }

  limpiar(): void {
    this._comanda.set(null);
    this._error.set(null);
    this._errorAccion.set(null);
  }

  limpiarError(): void {
    this._error.set(null);
    this._errorAccion.set(null);
  }

  private mutar(peticion: Observable<Comanda>): Observable<Comanda> {
    this._errorAccion.set(null);
    this._accionEnCurso.set(true);
    return peticion.pipe(
      tap((comanda) => this._comanda.set(comanda)),
      catchError((err: unknown) => {
        this._errorAccion.set(mensajeDeError(err));
        return EMPTY;
      }),
      finalize(() => this._accionEnCurso.set(false)),
    );
  }
}
